function CategoryTable({ byCategory }) {
  return (
    <table className="category-table">
      <thead>
        <tr>
          <th>Category</th>
          <th>Total</th>
          <th>Count</th>
          <th>Average</th>
        </tr>
      </thead>
      <tbody>
        {byCategory.map((row) => (
          <tr key={row.category}>
            <td>{row.category}</td>
            <td>₹{row.sum.toLocaleString()}</td>
            <td>{row.count}</td>
            <td>₹{row.mean.toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default CategoryTable
