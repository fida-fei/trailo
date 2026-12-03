import { useState } from 'react'
import Home from './pages/Home'
import PlannerForm from './pages/PlannerForm'
import Result from './pages/Result'
import { generatePlan } from './services/planService'

function App() {
  const [page, setPage] = useState('home')
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (data) => {
    setLoading(true)
    setError('')
    try {
      const result = await generatePlan(data)
      setPlan(result)
      setPage('result')
    } catch (err) {
      console.error(err)
      setError(err.message || 'Could not build your plan. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setPlan(null)
    setPage('planner')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <p className="text-2xl font-semibold text-forest">Building your plan... ✨</p>
      </div>
    )
  }

  return (
    <div>
      {error && (
        <p className="bg-red-100 text-red-700 text-center py-3">{error}</p>
      )}
      {page === 'home' && <Home onStart={() => setPage('planner')} />}
      {page === 'planner' && (
        <PlannerForm onSubmit={handleSubmit} onBack={() => setPage('home')} />
      )}
      {page === 'result' && <Result plan={plan} onReset={handleReset} />}
    </div>
  )
}

export default App