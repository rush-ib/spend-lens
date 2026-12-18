function SummaryCards({ total, forecastNextMonth }) {
  return (
    <div className="summary-cards">
      <div className="card">
        <span className="card-label">Total spend</span>
        <span className="card-value">₹{total.toLocaleString()}</span>
      </div>
      <div className="card">
        <span className="card-label">Forecast next month</span>
        <span className="card-value">₹{forecastNextMonth.toLocaleString()}</span>
      </div>
    </div>
  )
}

export default SummaryCards
