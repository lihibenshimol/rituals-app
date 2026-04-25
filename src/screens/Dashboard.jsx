import { useState } from 'react'
import { useMeals } from '../context/MealsContext'
import { calcCycleDay, getPhase, PHASES, phaseWidths, localDateStr } from '../utils/cycle'
import CycleSettings from '../components/CycleSettings'

const cardStyle = {
  background: '#FFFFFF',
  borderRadius: '24px',
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.06)',
}

const GOAL_CAL     = 1850
const GOAL_PROTEIN = 120

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good Morning'
  if (h < 17) return 'Good Afternoon'
  return 'Good Evening'
}

function fuelBadge(pct) {
  if (pct === 0)  return { label: 'Start Logging', bg: '#F3F4F6', text: '#9CA3AF' }
  if (pct < 0.5)  return { label: 'Just Starting', bg: '#EDF2EC', text: '#4D7C60' }
  if (pct < 0.85) return { label: 'On Track',      bg: '#EDF2EC', text: '#4D7C60' }
  if (pct < 1)    return { label: 'Almost There!', bg: '#FEF3C7', text: '#D97706' }
  return                  { label: 'Goal Reached!', bg: '#FBEAEA', text: '#C97070' }
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

const MOOD_OPTIONS   = ['😫', '😕', '😐', '🙂', '😄']
const ENERGY_OPTIONS = ['🪫', '😴', '⚡️', '🔥', '🚀']

export default function Dashboard() {
  const {
    todayMeals,
    dailyCheckins, addDailyCheckin,
    lastPeriodDate, setLastPeriodDate, setLastPeriodToday,
    cycleLength,    setCycleLength,
  } = useMeals()

  const [showSettings, setShowSettings] = useState(false)
  const today = localDateStr()
  const todayCheckin = dailyCheckins[today] ?? null

  // ── Nutrition ────────────────────────────────────────────────────────────
  const totalCal     = todayMeals.reduce((s, m) => s + m.calories, 0)
  const totalProtein = todayMeals.reduce((s, m) => s + m.protein,  0)
  const calPct       = Math.min(totalCal / GOAL_CAL, 1)
  const badge        = fuelBadge(calPct)
  const remaining    = Math.max(0, GOAL_CAL - totalCal)

  // ── Cycle ────────────────────────────────────────────────────────────────
  const cycleDay  = calcCycleDay(lastPeriodDate)
  const phase     = cycleDay ? getPhase(cycleDay, cycleLength) : null
  const widths    = phaseWidths(cycleLength)
  const cycleIsLong = cycleDay > cycleLength

  return (
    <>
      <div className="flex flex-col gap-4 p-5">

        {/* ── Header ─────────────────────────────────────────────────── */}
        <div className="pt-2 flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-[#9CA3AF] uppercase tracking-widest">Today</p>
            <h1 className="text-2xl font-bold text-[#1F2937] mt-0.5">{greeting()}, Lihi ✨</h1>
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="mt-1 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
            style={{ background: '#F3F4F6', color: '#9CA3AF' }}
            aria-label="Cycle settings"
          >
            <GearIcon />
          </button>
        </div>

        {/* ── Cycle Card ─────────────────────────────────────────────── */}
        {!lastPeriodDate ? (
          <div
            style={{ ...cardStyle, border: '1.5px dashed #EDCECE' }}
            className="p-6 flex flex-col items-center text-center gap-4"
          >
            <div className="w-14 h-14 rounded-full flex items-center justify-center text-2xl"
              style={{ background: '#FBEAEA' }}>
              🌸
            </div>
            <div>
              <p className="text-sm font-bold text-[#1F2937]">Start your cycle tracking</p>
              <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed">
                Log when your period started so Rituals can show phase-based nutrition insights.
              </p>
            </div>
            <div className="flex flex-col gap-2 w-full">
              <button
                onClick={setLastPeriodToday}
                className="w-full py-3 text-sm font-bold text-white rounded-full transition-opacity active:opacity-80"
                style={{ background: '#E19999' }}
              >
                Period Started Today
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="text-xs font-semibold transition-opacity active:opacity-60"
                style={{ color: '#9CA3AF' }}
              >
                Set a different date →
              </button>
            </div>
          </div>
        ) : (
          <div style={cardStyle} className="p-5">
            {/* Header row */}
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest">Cycle Status</p>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-3 py-1 rounded-full"
                  style={{ background: '#FBEAEA', color: '#C97070' }}>
                  Day {cycleDay} of {cycleLength}
                </span>
              </div>
            </div>

            {/* Phase */}
            <h2 className="text-xl font-bold text-[#1F2937]">{phase.name} Phase</h2>
            <p className="text-sm text-[#9CA3AF] mt-1">{phase.tip}</p>

            {/* Proportional phase strip */}
            <div className="mt-4 flex gap-1 h-2.5 rounded-full overflow-hidden">
              {PHASES.map((p, i) => (
                <div
                  key={p.name}
                  className="rounded-full transition-all duration-500"
                  style={{
                    width:      widths[i],
                    background: i === phase.index ? '#E19999' : '#F3F4F6',
                    minWidth:   i === phase.index ? '8px' : '4px',
                  }}
                />
              ))}
            </div>

            {/* Phase labels */}
            <div className="mt-1.5 flex">
              {PHASES.map((p, i) => (
                <div key={p.name} style={{ width: widths[i] }} className="flex justify-start overflow-hidden">
                  <span className="text-[10px] font-semibold truncate"
                    style={{ color: i === phase.index ? '#C97070' : '#D1D5DB' }}>
                    {p.short}
                  </span>
                </div>
              ))}
            </div>

            {cycleIsLong && (
              <p className="text-[11px] text-[#9CA3AF] mt-2">
                Day {cycleDay} — has your next period started?
              </p>
            )}

            {/* Footer */}
            <div className="mt-3 pt-3 border-t border-[#F3F4F6] flex items-center justify-between">
              <span className="text-[11px] text-[#9CA3AF]">
                Cycle length: {cycleLength} days
              </span>
              <div className="flex gap-3">
                <button
                  onClick={setLastPeriodToday}
                  className="text-[11px] font-semibold transition-opacity active:opacity-60"
                  style={{ color: '#E19999' }}
                >
                  Period today →
                </button>
                <button
                  onClick={() => setShowSettings(true)}
                  className="text-[11px] font-semibold transition-opacity active:opacity-60"
                  style={{ color: '#9CA3AF' }}
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Daily Check-in ─────────────────────────────────────────── */}
        <div style={cardStyle} className="p-5">
          <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest mb-4">
            Daily Check-in
          </p>

          {/* Mood row */}
          <div className="mb-4">
            <p className="text-xs font-semibold text-[#1F2937] mb-2">Mood</p>
            <div className="flex gap-2">
              {MOOD_OPTIONS.map((emoji, i) => {
                const val = i + 1
                const active = todayCheckin?.mood === val
                return (
                  <button key={val}
                    onClick={() => addDailyCheckin(today, { mood: val, energy: todayCheckin?.energy ?? null })}
                    className="flex-1 flex flex-col items-center py-2 rounded-2xl transition-all duration-150"
                    style={{
                      background: active ? '#FBEAEA' : '#F9FAFB',
                      border: active ? '1.5px solid #E19999' : '1.5px solid transparent',
                    }}>
                    <span className="text-xl">{emoji}</span>
                    <span className={`text-[10px] font-semibold mt-0.5 ${active ? 'text-[#E19999]' : 'text-[#9CA3AF]'}`}>{val}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Energy row */}
          <div>
            <p className="text-xs font-semibold text-[#1F2937] mb-2">Energy</p>
            <div className="flex gap-2">
              {ENERGY_OPTIONS.map((emoji, i) => {
                const val = i + 1
                const active = todayCheckin?.energy === val
                return (
                  <button key={val}
                    onClick={() => addDailyCheckin(today, { mood: todayCheckin?.mood ?? null, energy: val })}
                    className="flex-1 flex flex-col items-center py-2 rounded-2xl transition-all duration-150"
                    style={{
                      background: active ? '#EDF2EC' : '#F9FAFB',
                      border: active ? '1.5px solid #B8C5B0' : '1.5px solid transparent',
                    }}>
                    <span className="text-xl">{emoji}</span>
                    <span className={`text-[10px] font-semibold mt-0.5 ${active ? 'text-[#4D7C60]' : 'text-[#9CA3AF]'}`}>{val}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {todayCheckin?.mood && todayCheckin?.energy && (
            <p className="text-[11px] text-[#9CA3AF] mt-3 text-center">
              Logged today — Mood {todayCheckin.mood}/5 · Energy {todayCheckin.energy}/5
            </p>
          )}
        </div>

        {/* ── Daily Fuel ─────────────────────────────────────────────── */}
        <div style={cardStyle} className="p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest">Daily Fuel</p>
            <span className="text-xs font-semibold px-3 py-1 rounded-full transition-all duration-300"
              style={{ background: badge.bg, color: badge.text }}>
              {badge.label}
            </span>
          </div>

          <div className="flex items-end gap-1">
            <span className="text-3xl font-bold text-[#1F2937] transition-all duration-300">
              {totalCal.toLocaleString()}
            </span>
            <span className="text-base font-semibold text-[#9CA3AF] mb-0.5">
              / {GOAL_CAL.toLocaleString()} kcal
            </span>
          </div>

          <div className="w-full bg-[#F3F4F6] rounded-full h-3 mt-3 overflow-hidden">
            <div
              className="h-3 rounded-full transition-all duration-500"
              style={{ width: `${calPct * 100}%`, background: '#B8C5B0' }}
            />
          </div>

          <p className="text-xs text-[#9CA3AF] mt-2">
            {remaining > 0
              ? `${remaining.toLocaleString()} kcal remaining today`
              : 'Daily calorie goal reached!'}
          </p>
        </div>

        {/* ── Quick stats ────────────────────────────────────────────── */}
        <div className="flex gap-3">
          <div style={cardStyle} className="flex-1 p-4">
            <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest">Protein</p>
            <p className="text-lg font-bold mt-1 transition-all duration-300"
              style={{ color: totalProtein >= GOAL_PROTEIN ? '#4D7C60' : '#1F2937' }}>
              {totalProtein}g
            </p>
            <p className="text-xs text-[#9CA3AF]">of {GOAL_PROTEIN}g</p>
          </div>
          <div style={cardStyle} className="flex-1 p-4">
            <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest">Meals</p>
            <p className="text-lg font-bold text-[#1F2937] mt-1">{todayMeals.length}</p>
            <p className="text-xs text-[#9CA3AF]">logged today</p>
          </div>
        </div>

      </div>

      {/* ── Cycle Settings sheet ───────────────────────────────────────── */}
      {showSettings && (
        <CycleSettings
          lastPeriodDate={lastPeriodDate}
          setLastPeriodDate={setLastPeriodDate}
          cycleLength={cycleLength}
          setCycleLength={setCycleLength}
          onClose={() => setShowSettings(false)}
        />
      )}
    </>
  )
}
