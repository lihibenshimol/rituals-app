import { useMeals } from '../context/MealsContext'
import { calcCycleDay, getPhase, PHASES } from '../utils/cycle'
import { MARKER_STYLES } from '../utils/parseFood'

const cardStyle = {
  background: '#FFFFFF',
  borderRadius: '24px',
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.06)',
}

const MOOD_EMOJIS = ['😞', '😔', '😕', '😐', '🙂', '😊', '😄', '😁', '🤩', '🌟']

// Phase-specific nutrition advice keyed by phase index
const PHASE_ADVICE = [
  { // Menstrual
    nutrition: 'Focus on iron-rich foods (red meat, lentils, dark leafy greens) to replenish what your body loses. Anti-inflammatory omega-3s help with cramps.',
    avoid: 'Alcohol, excess caffeine, salty processed foods.',
    colour: '#E19999',
  },
  { // Follicular
    nutrition: 'Lighter, fresh foods support rising estrogen. Fermented foods (if histamine is not an issue) and leafy greens prime the follicular environment.',
    avoid: 'Heavy processed foods that blunt your natural energy surge.',
    colour: '#B8C5B0',
  },
  { // Ovulatory
    nutrition: 'Peak metabolism. Prioritise high-quality protein and antioxidant-rich vegetables to support the LH surge and egg quality.',
    avoid: 'High-FODMAP foods that may cause ovulation-time bloating.',
    colour: '#E19999',
  },
  { // Luteal
    nutrition: 'Complex carbs stabilise progesterone-driven cravings. Magnesium-rich foods (dark chocolate, pumpkin seeds) ease PMS symptoms.',
    avoid: 'Refined sugar — it amplifies mood swings and inflammation during this phase.',
    colour: '#9CA3AF',
  },
]

function avg(arr) {
  return arr.length ? Math.round(arr.reduce((s, v) => s + v, 0) / arr.length) : 0
}

function topMarkers(meals, n = 3) {
  const counts = {}
  meals.forEach((m) => m.markers?.forEach((tag) => { counts[tag] = (counts[tag] ?? 0) + 1 }))
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([tag, count]) => ({ tag, count }))
}

function uniqueDays(meals) {
  return new Set(meals.map((m) => new Date(m.timestamp).toISOString().slice(0, 10))).size
}

export default function InsightsScreen() {
  const { weekMeals, lastPeriodDate, cycleLength } = useMeals()

  // ── Cycle ─────────────────────────────────────────────────────────────
  const cycleDay = calcCycleDay(lastPeriodDate)
  const phase    = cycleDay ? getPhase(cycleDay, cycleLength) : null
  const advice   = phase ? PHASE_ADVICE[phase.index] : null

  // ── Weekly nutrition stats ─────────────────────────────────────────────
  const daysLogged  = uniqueDays(weekMeals)
  const avgCal      = avg(weekMeals.map((m) => m.calories))
  const avgProtein  = avg(weekMeals.map((m) => m.protein))
  const moodScores  = weekMeals.filter((m) => m.feeling !== null).map((m) => m.feeling)
  const avgMood     = moodScores.length ? (moodScores.reduce((s, v) => s + v, 0) / moodScores.length).toFixed(1) : null
  const triggers    = topMarkers(weekMeals)

  const hasData = weekMeals.length > 0

  return (
    <div className="flex flex-col gap-4 p-5">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="pt-2">
        <p className="text-sm font-semibold text-[#9CA3AF] uppercase tracking-widest">Insights</p>
        <h1 className="text-2xl font-bold text-[#1F2937] mt-0.5">Your Weekly Report</h1>
      </div>

      {/* ── Phase-based guidance ─────────────────────────────────────────── */}
      {phase ? (
        <div style={cardStyle} className="p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest">Phase Guidance</p>
            <span className="text-xs font-semibold px-3 py-1 rounded-full"
              style={{ background: '#FBEAEA', color: '#C97070' }}>
              Day {cycleDay} · {phase.name}
            </span>
          </div>

          {/* Phase strip */}
          <div className="flex gap-1 h-1.5 rounded-full overflow-hidden mb-3">
            {PHASES.map((p, i) => (
              <div key={p.name} className="flex-1 rounded-full"
                style={{ background: i === phase.index ? advice.colour : '#F3F4F6' }} />
            ))}
          </div>

          <p className="text-sm font-semibold text-[#1F2937] mb-1">Eat</p>
          <p className="text-xs text-[#6B7280] leading-relaxed mb-3">{advice.nutrition}</p>

          <p className="text-sm font-semibold text-[#1F2937] mb-1">Limit</p>
          <p className="text-xs text-[#6B7280] leading-relaxed">{advice.avoid}</p>
        </div>
      ) : (
        <div style={{ ...cardStyle, border: '1.5px dashed #EDCECE', background: '#FAFAFA' }}
          className="p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
            style={{ background: '#FBEAEA' }}>🌸</div>
          <div>
            <p className="text-sm font-bold text-[#1F2937]">Set your cycle date</p>
            <p className="text-xs text-[#9CA3AF] mt-0.5">Phase-based nutrition tips will appear here.</p>
          </div>
        </div>
      )}

      {/* ── Weekly stats ─────────────────────────────────────────────────── */}
      <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest px-1">This Week</p>

      {!hasData ? (
        <div style={{ ...cardStyle, background: '#FAFAFA', border: '1.5px dashed #E5E7EB' }}
          className="p-6 text-center">
          <p className="text-sm font-bold text-[#9CA3AF]">No meals logged this week</p>
          <p className="text-xs text-[#D1D5DB] mt-1">Start logging to see your trends here.</p>
        </div>
      ) : (
        <>
          {/* Stat cards row */}
          <div className="grid grid-cols-3 gap-3">
            <div style={cardStyle} className="p-4 flex flex-col items-center text-center">
              <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest">Avg Cal</p>
              <p className="text-lg font-bold text-[#1F2937] mt-1">{avgCal.toLocaleString()}</p>
              <p className="text-[10px] text-[#9CA3AF]">kcal/meal</p>
            </div>
            <div style={cardStyle} className="p-4 flex flex-col items-center text-center">
              <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest">Avg Protein</p>
              <p className="text-lg font-bold mt-1" style={{ color: '#4D7C60' }}>{avgProtein}g</p>
              <p className="text-[10px] text-[#9CA3AF]">per meal</p>
            </div>
            <div style={cardStyle} className="p-4 flex flex-col items-center text-center">
              <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest">Days Logged</p>
              <p className="text-lg font-bold text-[#1F2937] mt-1">{daysLogged}</p>
              <p className="text-[10px] text-[#9CA3AF]">of 7</p>
            </div>
          </div>

          {/* Avg mood */}
          {avgMood !== null && (
            <div style={cardStyle} className="px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest">Average Mood</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-xl font-bold text-[#1F2937]">{avgMood}<span className="text-sm font-semibold text-[#9CA3AF]"> / 10</span></p>
                  <span className="text-xl">{MOOD_EMOJIS[Math.round(Number(avgMood)) - 1]}</span>
                </div>
              </div>
              <p className="text-xs text-[#9CA3AF]">from {moodScores.length} check-ins</p>
            </div>
          )}

          {/* Top sensitivity triggers */}
          {triggers.length > 0 && (
            <div style={cardStyle} className="p-5">
              <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest mb-3">
                Top Sensitivity Triggers
              </p>
              <div className="flex flex-col gap-2">
                {triggers.map(({ tag, count }) => {
                  const s = MARKER_STYLES[tag] ?? { bg: '#F3F4F6', text: '#6B7280' }
                  const barPct = Math.min(100, (count / weekMeals.length) * 100)
                  return (
                    <div key={tag}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                          style={{ background: s.bg, color: s.text }}>
                          {tag}
                        </span>
                        <span className="text-[11px] text-[#9CA3AF] font-semibold">
                          {count} {count === 1 ? 'meal' : 'meals'}
                        </span>
                      </div>
                      <div className="w-full bg-[#F3F4F6] rounded-full h-1.5 overflow-hidden">
                        <div className="h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${barPct}%`, background: s.text, opacity: 0.6 }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
