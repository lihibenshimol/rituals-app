import { useState, useMemo } from 'react'
import { useMeals } from '../context/MealsContext'
import { MARKER_STYLES } from '../utils/parseFood'
import { localDateStr } from '../utils/cycle'

const cardStyle = {
  background: '#FFFFFF',
  borderRadius: '24px',
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.06)',
}

const MOOD_EMOJIS = ['😞', '😔', '😕', '😐', '🙂', '😊', '😄', '😁', '🤩', '🌟']

// Positive feelings get a sage chip, others get amber
const FEELING_CHIP = (f) =>
  ['Energetic', 'Focused', 'Clear-headed'].includes(f)
    ? { bg: '#EDF2EC', text: '#4D7C60' }
    : { bg: '#FEF3C7', text: '#92400E' }

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
}
function parseDateStr(str) {
  // "YYYY-MM-DD" → local midnight Date
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d)
}
function offsetDate(dateStr, days) {
  const d = parseDateStr(dateStr)
  d.setDate(d.getDate() + days)
  return localDateStr(d)
}
function friendlyDate(dateStr) {
  const d = parseDateStr(dateStr)
  const today = localDateStr()
  const yesterday = offsetDate(today, -1)
  if (dateStr === today)     return 'Today'
  if (dateStr === yesterday) return 'Yesterday'
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
}

function Chip({ bg, text, children }) {
  return (
    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: bg, color: text }}>
      {children}
    </span>
  )
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
      <path fillRule="evenodd" clipRule="evenodd"
        d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" />
    </svg>
  )
}

/** Top-3 most frequent items across all meals' symptoms arrays. */
function dominantFeelings(meals) {
  const counts = {}
  meals.forEach(m => m.symptoms?.forEach(s => { counts[s] = (counts[s] ?? 0) + 1 }))
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k)
}

export default function HistoryScreen() {
  const { allMeals, deleteMeal } = useMeals()
  const [viewDate,   setViewDate]   = useState(localDateStr())
  const [expandedId, setExpandedId] = useState(null)
  const [confirmId,  setConfirmId]  = useState(null)

  const dayMeals = useMemo(
    () => allMeals
      .filter(m => new Date(m.timestamp).toISOString().slice(0, 10) === viewDate)
      .sort((a, b) => b.timestamp - a.timestamp),
    [allMeals, viewDate]
  )

  const totalCal  = dayMeals.reduce((s, m) => s + (m.calories ?? 0), 0)
  const totalProt = dayMeals.reduce((s, m) => s + (m.protein  ?? 0), 0)
  const totalCarb = dayMeals.reduce((s, m) => s + (m.carbs    ?? 0), 0)
  const topFeelings = dominantFeelings(dayMeals)

  const isToday = viewDate === localDateStr()

  function navigate(dir) {
    setViewDate(prev => offsetDate(prev, dir))
    setExpandedId(null)
    setConfirmId(null)
  }

  function toggle(id) {
    setExpandedId(prev => prev === id ? null : id)
    setConfirmId(null)
  }

  function handleDelete(id) {
    if (confirmId === id) { deleteMeal(id); setExpandedId(null); setConfirmId(null) }
    else setConfirmId(id)
  }

  return (
    <div className="flex flex-col gap-4 p-5">

      {/* ── Header + day navigator ───────────────────────────────────────── */}
      <div className="pt-2">
        <p className="text-sm font-semibold text-[#9CA3AF] uppercase tracking-widest">Log History</p>
        <div className="flex items-center justify-between mt-1">
          <h1 className="text-2xl font-bold text-[#1F2937]">{friendlyDate(viewDate)}</h1>
          <div className="flex items-center gap-1">
            <button onClick={() => navigate(-1)}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
              style={{ background: '#F3F4F6', color: '#6B7280' }}>
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" clipRule="evenodd"
                  d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" />
              </svg>
            </button>
            <button onClick={() => navigate(1)}
              disabled={isToday}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors disabled:opacity-30"
              style={{ background: '#F3F4F6', color: '#6B7280' }}>
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" clipRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* ── Daily totals bar ─────────────────────────────────────────────── */}
      <div style={cardStyle} className="px-4 py-4 grid grid-cols-4 divide-x divide-[#F3F4F6]">
        {[
          { label: 'Calories', value: totalCal.toLocaleString(), color: '#C97070' },
          { label: 'Protein',  value: `${totalProt}g`,           color: '#4D7C60' },
          { label: 'Carbs',    value: `${totalCarb}g`,           color: '#B45309' },
          { label: 'Meals',    value: String(dayMeals.length),   color: '#1F2937' },
        ].map(({ label, value, color }) => (
          <div key={label} className="flex flex-col items-center px-1">
            <p className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-widest">{label}</p>
            <p className="text-base font-bold mt-0.5" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* ── Dominant feelings summary ────────────────────────────────────── */}
      {topFeelings.length > 0 && (
        <div style={cardStyle} className="px-5 py-3 flex items-center gap-3">
          <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-widest flex-shrink-0">
            Patterns
          </p>
          <div className="flex gap-1.5 flex-wrap">
            {topFeelings.map(f => {
              const { bg, text } = FEELING_CHIP(f)
              return <Chip key={f} bg={bg} text={text}>{f}</Chip>
            })}
          </div>
        </div>
      )}

      {/* ── Entry list ───────────────────────────────────────────────────── */}
      {dayMeals.length === 0 ? (
        <div style={{ ...cardStyle, border: '1.5px dashed #E5E7EB', background: '#FAFAFA' }}
          className="p-8 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: '#F3F4F6' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth={1.5} className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-sm font-bold text-[#9CA3AF]">No meals logged</p>
          <p className="text-xs text-[#D1D5DB]">
            {isToday ? 'Head to the Log tab to add your first entry.' : 'Nothing was logged on this day.'}
          </p>
        </div>
      ) : (
        <div style={cardStyle} className="overflow-hidden divide-y divide-[#F9FAFB]">
          {dayMeals.map(meal => {
            const expanded   = expandedId === meal.id
            const confirming = confirmId  === meal.id

            return (
              <div key={meal.id}>
                {/* Collapsed row */}
                <button
                  className="w-full flex items-start gap-4 px-5 py-4 text-left transition-colors duration-100"
                  style={{ background: expanded ? '#FAFAFA' : 'transparent' }}
                  onClick={() => toggle(meal.id)}
                >
                  <div className="flex flex-col items-center gap-1.5 flex-shrink-0 pt-0.5">
                    <span className="text-xs font-semibold text-[#9CA3AF]">{formatTime(meal.timestamp)}</span>
                    <div className="w-2 h-2 rounded-full" style={{ background: '#E19999' }} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#1F2937] leading-snug truncate">{meal.foodName}</p>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {meal.feeling !== null && (
                          <span className="text-base">{MOOD_EMOJIS[(meal.feeling ?? 1) - 1]}</span>
                        )}
                        <svg viewBox="0 0 20 20" fill="#D1D5DB" className="w-4 h-4 transition-transform duration-200"
                          style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                          <path fillRule="evenodd" clipRule="evenodd"
                            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                        </svg>
                      </div>
                    </div>

                    {/* Nutrition chips */}
                    <div className="flex gap-1.5 flex-wrap mt-1.5">
                      <Chip bg="#FBEAEA" text="#C97070">{meal.calories} kcal</Chip>
                      <Chip bg="#EDF2EC" text="#4D7C60">{meal.protein}g protein</Chip>
                      <Chip bg="#FEF3C7" text="#B45309">{meal.carbs ?? 0}g carbs</Chip>
                      {meal.markers?.map(m => {
                        const s = MARKER_STYLES[m] ?? { bg: '#F3F4F6', text: '#6B7280' }
                        return <Chip key={m} bg={s.bg} text={s.text}>{m}</Chip>
                      })}
                    </div>
                  </div>
                </button>

                {/* Expanded detail */}
                {expanded && (
                  <div className="px-5 pb-4 flex flex-col gap-3" style={{ background: '#FAFAFA' }}>

                    {meal.explanation ? (
                      <div className="rounded-2xl px-4 py-3" style={{ background: '#F3F4F6' }}>
                        <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-widest mb-1">AI Analysis</p>
                        <p className="text-xs text-[#4B5563] leading-relaxed">{meal.explanation}</p>
                      </div>
                    ) : null}

                    {meal.symptoms?.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-widest mb-1.5">
                          How you felt
                        </p>
                        <div className="flex gap-1.5 flex-wrap">
                          {meal.symptoms.map(f => {
                            const { bg, text } = FEELING_CHIP(f)
                            return <Chip key={f} bg={bg} text={text}>{f}</Chip>
                          })}
                        </div>
                      </div>
                    )}

                    {meal.notes ? (
                      <div>
                        <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-widest mb-1">Notes</p>
                        <p className="text-xs text-[#6B7280] italic leading-relaxed">"{meal.notes}"</p>
                      </div>
                    ) : null}

                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => handleDelete(meal.id)}
                        className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all duration-150"
                        style={confirming
                          ? { background: '#FEE2E2', color: '#B91C1C' }
                          : { background: '#F3F4F6', color: '#9CA3AF' }}>
                        <TrashIcon />
                        {confirming ? 'Tap again to confirm' : 'Delete entry'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
