import { useEffect, useState } from 'react'
import SummaryCards from './components/SummaryCards'
import CategoryTable from './components/CategoryTable'
import MonthBars from './components/MonthBars'
import OutlierList from './components/OutlierList'
import './App.css'

function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('All')

  useEffect(() => {
    fetch('/summary.json')
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load summary.json (${res.status})`)
        return res.json()
      })
      .then(setData)
      .catch((err) => setError(err.message))
  }, [])

  if (error) {
    return <p className="status error">Error: {error}</p>
  }

  if (!data) {
    return <p className="status">Loading...</p>
  }

  return (
    <div className="app">
      <h1>Spend Lens</h1>

      <SummaryCards total={data.total} forecastNextMonth={data.forecast_next_month} />

      <section>
        <h2>Spend by category</h2>
        <CategoryTable byCategory={data.by_category} />
      </section>

      <section>
        <h2>Spend by month</h2>
        <MonthBars byMonth={data.by_month} />
      </section>

      <section>
        <h2>Outliers</h2>
        <label className="category-filter">
          Filter by category:{' '}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">All</option>
            {data.by_category.map((c) => (
              <option key={c.category} value={c.category}>
                {c.category}
              </option>
            ))}
          </select>
        </label>
        <OutlierList outliers={data.outliers} selectedCategory={selectedCategory} />
      </section>
    </div>
  )
}

export default App
