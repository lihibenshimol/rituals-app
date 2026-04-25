export const PHASES = [
  { index: 0, name: 'Menstrual',  short: 'Men', tip: 'Rest and restore. Warm foods and gentle movement.' },
  { index: 1, name: 'Follicular', short: 'Fol', tip: 'Energy is rising. Great time to start new things.' },
  { index: 2, name: 'Ovulatory',  short: 'Ovu', tip: 'Peak energy & strength. Great day to train hard.' },
  { index: 3, name: 'Luteal',     short: 'Lut', tip: 'Slow down and nourish. Prioritize sleep and protein.' },
]

/** Returns today's local date as "YYYY-MM-DD" without UTC shift. */
export function localDateStr(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

/** Parses "YYYY-MM-DD" as local midnight (avoids UTC-midnight timezone trap). */
function parseLocalDate(str) {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Returns the current cycle day (1-indexed, Day 1 = period start). */
export function calcCycleDay(lastPeriodDateStr) {
  if (!lastPeriodDateStr) return null
  const today = parseLocalDate(localDateStr())
  const last  = parseLocalDate(lastPeriodDateStr)
  return Math.max(1, Math.floor((today - last) / 86_400_000) + 1)
}

/**
 * Returns the PHASES entry for a given cycle day, adjusted to cycleLength.
 * Ovulation is medically ~14 days before the next period, so:
 *   ovuDay = cycleLength - 14
 */
export function getPhase(cycleDay, cycleLength = 28) {
  const ovuDay = Math.max(6, cycleLength - 14) // guard: never before follicular
  if (cycleDay <= 5)       return PHASES[0]
  if (cycleDay < ovuDay)   return PHASES[1]
  if (cycleDay === ovuDay) return PHASES[2]
  return PHASES[3]
}

/**
 * Returns proportional percentage widths for the 4-segment phase strip.
 * Menstrual = 5 days, Ovulatory = 1 day, Luteal = 14 days (constant).
 * Follicular = the remainder.
 */
export function phaseWidths(cycleLength = 28) {
  const ovuDay  = Math.max(6, cycleLength - 14)
  const follDays = Math.max(0, ovuDay - 1 - 5)
  const lutDays  = cycleLength - ovuDay
  const total    = cycleLength
  const pct      = (n) => `${((n / total) * 100).toFixed(1)}%`
  return [pct(5), pct(follDays), pct(1), pct(lutDays)]
}

/** Human-readable day-range labels for the phase strip tooltip/legend. */
export function phaseLabels(cycleLength = 28) {
  const ovuDay = Math.max(6, cycleLength - 14)
  return [
    'Days 1–5',
    `Days 6–${ovuDay - 1}`,
    `Day ${ovuDay}`,
    `Days ${ovuDay + 1}–${cycleLength}`,
  ]
}
