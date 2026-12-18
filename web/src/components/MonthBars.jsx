function MonthBars({ byMonth }) {
  const max = Math.max(...byMonth.map((m) => m.total), 1)

  return (
    <div className="month-bars">
      {byMonth.map((m) => (
        <div className="month-row" key={m.month}>
          <span className="month-label">{m.month}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(m.total / max) * 100}%` }} />
          </div>
          <span className="month-total">₹{m.total.toLocaleString()}</span>
        </div>
      ))}
    </div>
  )
}

export default MonthBars
