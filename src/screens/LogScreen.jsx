import { useState, useRef, useEffect } from 'react'
import { useMeals } from '../context/MealsContext'
import { parseFoodWithAI, MARKER_STYLES } from '../utils/parseFood'

const cardStyle = {
  background: '#FFFFFF',
  borderRadius: '24px',
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.06)',
}

const MOOD_EMOJIS = ['😞', '😔', '😕', '😐', '🙂', '😊', '😄', '😁', '🤩', '🌟']

// Unified feelings list — positive states first, then digestive, cognitive, physical
export const FEELINGS = [
  'Energetic', 'Focused', 'Clear-headed',
  'Bloated',   'Digestive Pain',
  'Brain Fog', 'Sluggish', 'Fatigue',
  'Skin Flushing', 'Itchiness', 'Heart Racing',
]

// Colour per feeling type
const FEELING_STYLE = (f) => {
  if (['Energetic', 'Focused', 'Clear-headed'].includes(f))
    return { background: '#EDF2EC', color: '#4D7C60', border: '1.5px solid #B8C5B0' }
  return { background: '#FBEAEA', color: '#C97070', border: '1.5px solid #E19999' }
}

// status: null | 'loading' | { calories, protein, carbs, markers, explanation }

export default function LogScreen() {
  const { addMeal } = useMeals()
  const textareaRef = useRef(null)

  const [foodText,     setFoodText]     = useState('')
  const [selectedMood, setSelectedMood] = useState(null)
  const [feelings,     setFeelings]     = useState([])
  const [notes,        setNotes]        = useState('')
  const [status,       setStatus]       = useState(null)

  useEffect(() => { textareaRef.current?.focus() }, [])

  const isLoading = status === 'loading'
  const isSuccess = status && status !== 'loading'
  const canSubmit = foodText.trim().length > 0 && !isLoading

  function toggleFeeling(f) {
    setFeelings(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f])
  }

  async function handleSubmit() {
    if (!canSubmit) return
    const name = foodText.trim()
    setStatus('loading')

    const { calories, protein, carbs, markers, explanation } = await parseFoodWithAI(name)

    addMeal({
      foodName: name, calories, protein, carbs,
      feeling: selectedMood, markers,
      symptoms: feelings,        // reuse symptoms field for feelings
      notes: notes.trim(), explanation,
    })

    setFoodText('')
    setSelectedMood(null)
    setFeelings([])
    setNotes('')
    setStatus({ calories, protein, carbs, markers, explanation })

    setTimeout(() => { setStatus(null); textareaRef.current?.focus() }, 4000)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit() }
  }

  return (
    <div className="flex flex-col gap-4 p-5">

      {/* ── Success toast ─────────────────────────────────────────────────── */}
      {isSuccess && (
        <div
          key={status.calories}
          className="toast-in fixed top-4 left-1/2 z-50 bg-white rounded-2xl p-4 flex flex-col gap-2"
          style={{
            boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
            border: '1.5px solid #E5E7EB',
            transform: 'translateX(-50%)',
            width: 'min(340px, calc(100vw - 32px))',
          }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: '#EDF2EC' }}>
              <svg viewBox="0 0 20 20" fill="#4D7C60" className="w-3.5 h-3.5">
                <path fillRule="evenodd" clipRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
              </svg>
            </div>
            <p className="text-xs font-bold text-[#1F2937]">Ritual Logged ✨</p>
          </div>

          <p className="text-xs text-[#9CA3AF]" style={{ paddingLeft: '28px' }}>
            {status.calories} kcal · {status.protein}g protein · {status.carbs}g carbs
          </p>

          {status.markers.length > 0 && (
            <div className="flex gap-1.5 flex-wrap" style={{ paddingLeft: '28px' }}>
              {status.markers.map(m => (
                <span key={m} className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={MARKER_STYLES[m]}>
                  {m}
                </span>
              ))}
            </div>
          )}

          {status.explanation && (
            <p className="text-[11px] text-[#6B7280] leading-relaxed border-t border-[#F3F4F6] pt-2 mt-0.5"
              style={{ paddingLeft: '28px' }}>
              {status.explanation}
            </p>
          )}
        </div>
      )}

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="pt-2">
        <p className="text-sm font-semibold text-[#9CA3AF] uppercase tracking-widest">Check-In</p>
        <h1 className="text-2xl font-bold text-[#1F2937] mt-0.5">How are you doing?</h1>
      </div>

      {/* ── Food input ──────────────────────────────────────────────────────── */}
      <div style={cardStyle} className="p-5">
        <label className="block text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest mb-3">
          What did you eat?
        </label>
        <textarea
          ref={textareaRef}
          value={foodText}
          onChange={e => setFoodText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g. Greek yogurt with berries, protein shake, grilled chicken..."
          rows={4}
          disabled={isLoading}
          className="w-full resize-none text-sm text-[#1F2937] placeholder-[#D1D5DB] border border-[#E5E7EB] rounded-2xl p-4 outline-none transition-colors duration-150 focus:border-[#E19999] disabled:opacity-50"
          style={{ fontFamily: 'Assistant, sans-serif' }}
        />
        <p className="text-[11px] text-[#9CA3AF] mt-2 text-right">
          Enter to submit · Shift+Enter for new line
        </p>
      </div>

      {/* ── How did you feel? ───────────────────────────────────────────────── */}
      <div style={cardStyle} className="p-5">
        <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest mb-3">
          How do you feel after eating?
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {FEELINGS.map(f => {
            const active = feelings.includes(f)
            const style  = active ? FEELING_STYLE(f) : { background: '#F3F4F6', color: '#6B7280', border: '1.5px solid transparent' }
            return (
              <button key={f} onClick={() => toggleFeeling(f)}
                className="text-xs font-semibold px-3 py-1.5 rounded-full transition-all duration-150"
                style={style}>
                {f}
              </button>
            )
          })}
        </div>
        <label className="block text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest mb-2">
          Notes
        </label>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Any observations about your body, energy, or digestion..."
          rows={2}
          disabled={isLoading}
          className="w-full resize-none text-sm text-[#1F2937] placeholder-[#D1D5DB] border border-[#E5E7EB] rounded-2xl p-3 outline-none transition-colors duration-150 focus:border-[#B8C5B0] disabled:opacity-50"
          style={{ fontFamily: 'Assistant, sans-serif' }}
        />
      </div>

      {/* ── Overall mood (1–10) ──────────────────────────────────────────────── */}
      <div style={cardStyle} className="p-5">
        <label className="block text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest mb-4">
          Overall feeling (1–10)
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {MOOD_EMOJIS.map((emoji, i) => {
            const value = i + 1
            const isSelected = selectedMood === value
            return (
              <button key={value}
                onClick={() => setSelectedMood(prev => prev === value ? null : value)}
                className="flex-shrink-0 flex flex-col items-center gap-1 w-12 py-2 rounded-2xl transition-all duration-150"
                style={{
                  background: isSelected ? '#FBEAEA' : '#F9FAFB',
                  border: isSelected ? '1.5px solid #E19999' : '1.5px solid transparent',
                }}>
                <span className="text-xl">{emoji}</span>
                <span className={`text-xs font-semibold ${isSelected ? 'text-[#E19999]' : 'text-[#9CA3AF]'}`}>
                  {value}
                </span>
              </button>
            )
          })}
        </div>
        {selectedMood && (
          <p className="text-xs text-[#9CA3AF] mt-3">
            Feeling: <span className="font-semibold text-[#E19999]">{selectedMood}/10</span>
          </p>
        )}
      </div>

      {/* ── Submit ──────────────────────────────────────────────────────────── */}
      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="w-full py-4 font-bold text-base rounded-full transition-all duration-200 flex items-center justify-center gap-2"
        style={{
          background:   canSubmit ? '#E19999' : '#F3F4F6',
          color:        canSubmit ? '#FFFFFF'  : '#9CA3AF',
          borderRadius: '9999px',
          cursor:       canSubmit ? 'pointer'  : 'not-allowed',
        }}
      >
        {isLoading ? (
          <>
            <svg className="spin w-4 h-4" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" d="M12 2a10 10 0 0110 10" />
            </svg>
            Analyzing with AI…
          </>
        ) : (
          'Save Check-In'
        )}
      </button>
    </div>
  )
}
