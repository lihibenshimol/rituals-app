import { useState } from 'react'
import { localDateStr } from '../utils/cycle'

const today = localDateStr()

export default function CycleSettings({ lastPeriodDate, setLastPeriodDate, cycleLength, setCycleLength, onClose }) {
  const [dateInput,   setDateInput]   = useState(lastPeriodDate ?? '')
  const [lengthInput, setLengthInput] = useState(cycleLength)

  function handleSave() {
    if (dateInput) setLastPeriodDate(dateInput)
    setCycleLength(lengthInput)
    onClose()
  }

  function adjustLength(delta) {
    setLengthInput((prev) => Math.min(40, Math.max(21, prev + delta)))
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fade-in fixed inset-0 z-40"
        style={{ background: 'rgba(31, 41, 55, 0.35)' }}
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        className="slide-up fixed bottom-0 left-1/2 z-50 w-full max-w-md bg-white"
        style={{ borderRadius: '24px 24px 0 0', transform: 'translateX(-50%)' }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#E5E7EB]" />
        </div>

        <div className="px-6 pb-8 pt-3 flex flex-col gap-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#1F2937]">Cycle Settings</h2>
              <p className="text-xs text-[#9CA3AF] mt-0.5">Used to calculate your phase automatically.</p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ background: '#F3F4F6' }}
            >
              <svg viewBox="0 0 20 20" fill="#9CA3AF" className="w-4 h-4">
                <path fillRule="evenodd" clipRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" />
              </svg>
            </button>
          </div>

          {/* Last period date */}
          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest mb-2">
              When did your last period start?
            </label>
            <input
              type="date"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              max={today}
              className="w-full border border-[#E5E7EB] rounded-2xl px-4 py-3.5 text-sm font-semibold text-[#1F2937] outline-none transition-colors cursor-pointer"
              style={{ fontFamily: 'Assistant, sans-serif', colorScheme: 'light' }}
              onFocus={(e) => (e.target.style.borderColor = '#E19999')}
              onBlur={(e)  => (e.target.style.borderColor = '#E5E7EB')}
            />
            {/* Quick-set today */}
            <button
              onClick={() => setDateInput(today)}
              className="mt-2 text-xs font-semibold transition-opacity active:opacity-60"
              style={{ color: '#E19999' }}
            >
              Set to today →
            </button>
          </div>

          {/* Cycle length stepper */}
          <div>
            <label className="block text-xs font-semibold text-[#9CA3AF] uppercase tracking-widest mb-3">
              Average Cycle Length
            </label>
            <div className="flex items-center justify-between bg-[#F9FAFB] rounded-2xl px-4 py-3">
              <button
                onClick={() => adjustLength(-1)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold text-[#1F2937] transition-colors active:bg-[#E5E7EB]"
                style={{ background: '#FFFFFF', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
              >
                −
              </button>

              <div className="text-center">
                <span className="text-3xl font-bold text-[#1F2937]">{lengthInput}</span>
                <span className="text-base font-semibold text-[#9CA3AF] ml-1">days</span>
                <p className="text-[11px] text-[#9CA3AF] mt-0.5">Typical range: 21–40</p>
              </div>

              <button
                onClick={() => adjustLength(1)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold text-[#1F2937] transition-colors active:bg-[#E5E7EB]"
                style={{ background: '#FFFFFF', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
              >
                +
              </button>
            </div>
          </div>

          {/* Save */}
          <button
            onClick={handleSave}
            className="w-full py-4 text-white font-bold text-base rounded-full transition-opacity active:opacity-80"
            style={{ background: '#E19999', borderRadius: '9999px' }}
          >
            Save Settings
          </button>
        </div>
      </div>
    </>
  )
}
