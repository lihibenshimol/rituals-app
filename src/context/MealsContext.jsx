import { createContext, useContext, useState, useEffect, useMemo } from 'react'
import { localDateStr } from '../utils/cycle'

const MealsContext = createContext(null)

const MEALS_KEY    = 'rituals_meals'
const CYCLE_KEY    = 'rituals_cycle_date'
const LENGTH_KEY   = 'rituals_cycle_length'
const CHECKIN_KEY  = 'rituals_checkins'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export function MealsProvider({ children }) {

  // ── Meals ──────────────────────────────────────────────────────────────────
  const [meals, setMeals] = useState(() => {
    try { return JSON.parse(localStorage.getItem(MEALS_KEY) ?? '[]') }
    catch { return [] }
  })
  useEffect(() => { localStorage.setItem(MEALS_KEY, JSON.stringify(meals)) }, [meals])

  // ── Daily check-ins ────────────────────────────────────────────────────────
  // Shape: { "YYYY-MM-DD": { mood: 1-5, energy: 1-5, timestamp: number } }
  const [dailyCheckins, setDailyCheckins] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CHECKIN_KEY) ?? '{}') }
    catch { return {} }
  })
  useEffect(() => { localStorage.setItem(CHECKIN_KEY, JSON.stringify(dailyCheckins)) }, [dailyCheckins])

  // ── Cycle date ─────────────────────────────────────────────────────────────
  const [lastPeriodDate, setLastPeriodDateState] = useState(
    () => localStorage.getItem(CYCLE_KEY) ?? null
  )
  useEffect(() => {
    if (lastPeriodDate) localStorage.setItem(CYCLE_KEY, lastPeriodDate)
    else                localStorage.removeItem(CYCLE_KEY)
  }, [lastPeriodDate])

  // ── Cycle length ───────────────────────────────────────────────────────────
  const [cycleLength, setCycleLengthState] = useState(() => {
    const s = localStorage.getItem(LENGTH_KEY)
    return s ? Number(s) : 28
  })
  useEffect(() => { localStorage.setItem(LENGTH_KEY, String(cycleLength)) }, [cycleLength])

  // ── Derived slices ─────────────────────────────────────────────────────────
  const todayKey = localDateStr()

  const todayMeals = useMemo(
    () => meals.filter(m => new Date(m.timestamp).toISOString().slice(0, 10) === todayKey),
    [meals, todayKey]
  )

  const weekMeals = useMemo(
    () => meals.filter(m => m.timestamp >= Date.now() - WEEK_MS),
    [meals]
  )

  // ── Actions ────────────────────────────────────────────────────────────────
  function addMeal({
    foodName, calories, protein, carbs = 0,
    feeling, markers = [], symptoms = [], notes = '', explanation = '',
  }) {
    setMeals(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        foodName,
        calories,
        protein,
        carbs,
        feeling: feeling ?? null,
        markers,
        symptoms,
        notes,
        explanation,
      },
    ])
  }

  function deleteMeal(id) {
    setMeals(prev => prev.filter(m => m.id !== id))
  }

  /** Upsert today's (or any date's) check-in. Merges with existing values. */
  function addDailyCheckin(dateStr, { mood, energy }) {
    setDailyCheckins(prev => ({
      ...prev,
      [dateStr]: { mood, energy, timestamp: Date.now() },
    }))
  }

  function setLastPeriodDate(dateStr) { setLastPeriodDateState(dateStr) }
  function setLastPeriodToday()       { setLastPeriodDateState(localDateStr()) }
  function setCycleLength(n)          { setCycleLengthState(Math.min(40, Math.max(21, Number(n)))) }

  return (
    <MealsContext.Provider value={{
      // meal data
      allMeals: meals,
      todayMeals,
      weekMeals,
      addMeal,
      deleteMeal,
      // daily check-ins
      dailyCheckins,
      addDailyCheckin,
      // cycle
      lastPeriodDate,
      setLastPeriodDate,
      setLastPeriodToday,
      cycleLength,
      setCycleLength,
    }}>
      {children}
    </MealsContext.Provider>
  )
}

export function useMeals() {
  const ctx = useContext(MealsContext)
  if (!ctx) throw new Error('useMeals must be used inside MealsProvider')
  return ctx
}
