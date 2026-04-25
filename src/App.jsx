import { useState } from 'react'
import './App.css'
import { MealsProvider } from './context/MealsContext'
import BottomNav from './components/BottomNav'
import Dashboard from './screens/Dashboard'
import LogScreen from './screens/LogScreen'
import HistoryScreen from './screens/HistoryScreen'
import InsightsScreen from './screens/InsightsScreen'

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')

  return (
    <MealsProvider>
      <div className="flex justify-center min-h-dvh" style={{ background: '#F9FAFB' }}>
        <div className="relative w-full max-w-md min-h-dvh flex flex-col" style={{ background: '#F9FAFB' }}>
          <main className="flex-1 overflow-y-auto pb-20">
            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'log'       && <LogScreen />}
            {activeTab === 'history'   && <HistoryScreen />}
            {activeTab === 'insights'  && <InsightsScreen />}
          </main>
          <BottomNav active={activeTab} onChange={setActiveTab} />
        </div>
      </div>
    </MealsProvider>
  )
}
