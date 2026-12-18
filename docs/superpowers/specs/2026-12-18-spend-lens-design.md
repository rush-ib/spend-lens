# Spend Lens — Design

## Purpose

A small personal-finance analysis portfolio project demonstrating pandas/numpy data
cleaning + a static React dashboard, with no backend server and no chart library.
Intended as an interview-ready artifact: realistic messy data, visible cleaning
decisions, and a from-scratch UI.

## Architecture

Two independent pieces joined by one static JSON file:

```
analysis/transactions.csv   (input, hand-authored, intentionally messy)
        |
        v
analysis/analyze.py         (pandas/numpy batch job, run manually)
        |
        v
web/public/summary.json     (static output, read-only from the frontend's perspective)
        |
        v
web/src/*                   (Vite + React, fetches the JSON at runtime)
```

No API server. The React app is a pure static site that fetches a static file.
Re-running `analyze.py` regenerates `summary.json`; re-running `npm run dev` picks
up the new file on refresh.

## Data: `analysis/transactions.csv`

Columns: `date,description,category,amount`. ~60 rows spanning 4-6 months.
Categories: Food, Travel, Rent, Shopping, Subscriptions.

Planted mess (so the cleaning code has real work to do and can be narrated in an
interview):
- 2 rows with missing/blank category
- 2 rows with amount formatted like `"₹1,200"` (currency symbol + thousands comma)
- 2 exact duplicate rows
- 1 row with a date in a different format than the rest (e.g. `DD/MM/YYYY` among
  `YYYY-MM-DD`)
- 3 outlier amounts (e.g. a ₹9,000 Food purchase) to be caught by z-score flagging

## Pipeline: `analysis/analyze.py`

Steps, in order:
1. `pd.read_csv` to load.
2. Clean `amount`: `.str.replace("₹", "").str.replace(",", "")` then
   `pd.to_numeric(errors="coerce")`.
3. Parse `date` with `pd.to_datetime(errors="coerce")`; drop rows where parsing
   failed (`NaT`).
4. `drop_duplicates()` to remove exact dupes.
5. `fillna({"category": "Uncategorized"})` for missing categories.
6. Add `month = date.dt.to_period("M").astype(str)`.
7. Category aggregates: `groupby("category")["amount"].agg(["sum","count","mean"])`,
   sorted by `sum` descending.
8. Monthly totals: `groupby("month")["amount"].sum()`.
9. Z-scores per category via `groupby("category")["amount"].transform(...)` using
   `np.mean`/`np.std` on each group. Guard: a category with exactly 1 row has
   `std == 0`, which would divide-by-zero into `inf`/`NaN` — treat that row's z-score
   as `0` (not an outlier) rather than propagating `NaN` into the JSON.
10. Flag rows where `abs(z) > 2` as outliers.
11. Forecast: `np.polyfit(month_index, monthly_total, 1)` then
    `np.polyval(coeffs, next_month_index)` for next month's predicted total. This is
    a toy linear forecast over 4-6 points — explicitly not meant to be statistically
    robust, just a demonstration of `polyfit`/`polyval`.
12. Build the summary dict and `json.dump` it to `web/public/summary.json`.
    Every numpy scalar (`np.float64`, `np.int64`) must be cast to a native Python
    `float`/`int` before dumping — `json.dump` raises `TypeError` on numpy types
    otherwise. Cast at construction time (e.g. `float(row.amount)`), not via a
    custom encoder, to keep the script simple.

### `summary.json` shape

```json
{
  "generated_at": "2026-12-18T12:00:00",
  "total": 0,
  "by_category": [{"category": "Food", "sum": 0, "count": 0, "mean": 0}],
  "by_month": [{"month": "2026-08", "total": 0}],
  "outliers": [{"date": "2026-08-14", "description": "...", "category": "Food", "amount": 9000, "z": 3.1}],
  "forecast_next_month": 0
}
```

## Frontend: `web/src`

- `App.jsx`: fetches `/summary.json` inside `useEffect(() => {...}, [])`, stores the
  parsed JSON in `useState`, and renders one of three states: loading, error (fetch
  failed or non-OK response), or loaded (renders the dashboard).
- `SummaryCards`: receives `total` and `forecast_next_month` as props, renders as
  simple stat cards.
- `CategoryTable`: receives `by_category` as a prop, renders a plain HTML table.
- `MonthBars`: receives `by_month` as a prop. Each bar is a `<div>` whose inline
  `style.width` is `${total / max * 100}%` — no chart library, max computed from the
  data.
- `OutlierList`: receives `outliers` as a prop and a `selectedCategory` filter value;
  renders only outliers matching the filter (or all, if filter is "All").
- The category `<select>` lives in `App.jsx` local state (`useState`) and is passed
  down to filter `OutlierList`; its options are derived from `by_category`.

## Error handling

- Fetch failure or non-2xx response in `App.jsx` sets an error state and renders a
  plain error message instead of the dashboard — no retry logic, no error boundary
  (out of scope for a static demo).
- `analyze.py` is a one-shot script, run manually from the command line; it is not
  wrapped in a CLI framework or given flag parsing, matching the scope of the brief.

## Testing / verification

- No automated test suite (out of scope for this project's size). Verification is
  manual: run `analyze.py`, confirm `summary.json` has sane values (totals add up,
  outliers are the planted ones, no `NaN`/`Infinity` in the JSON), then run the dev
  server and visually confirm all four components render with real data, the
  category filter works, and loading/error states are reachable (e.g. by temporarily
  renaming `summary.json` to simulate a fetch error).

## Ship

1. Run `analyze.py`, then `npm run dev` in `web/`, verify at `localhost:5173`, take a
   screenshot.
2. Write `README.md`: what it does, stack, how to run (2 commands:
   `python analysis/analyze.py` and `npm --prefix web run dev`), and the screenshot.
3. Create a public GitHub repo `spend-lens` via `gh repo create`, push, and report
   the link.

## Out of scope

- No backend/API server, no database, no auth.
- No chart library (explicit constraint — bars are styled `<div>`s).
- No automated tests.
- No CI/CD.
