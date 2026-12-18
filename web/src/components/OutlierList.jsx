function OutlierList({ outliers, selectedCategory }) {
  const filtered =
    selectedCategory === 'All'
      ? outliers
      : outliers.filter((o) => o.category === selectedCategory)

  if (filtered.length === 0) {
    return <p className="outlier-empty">No outliers for this category.</p>
  }

  return (
    <ul className="outlier-list">
      {filtered.map((o, i) => (
        <li key={i}>
          <span className="outlier-date">{o.date}</span>
          <span className="outlier-desc">{o.description}</span>
          <span className="outlier-category">{o.category}</span>
          <span className="outlier-amount">₹{o.amount.toLocaleString()}</span>
          <span className="outlier-z">z={o.z}</span>
        </li>
      ))}
    </ul>
  )
}

export default OutlierList
