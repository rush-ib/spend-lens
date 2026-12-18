# Spend Lens

A small personal-finance analysis tool. A pandas/numpy script cleans a messy
transactions CSV and produces a summary JSON; a static React dashboard reads
that JSON and renders it — no backend server, no chart library.

![Spend Lens dashboard](screenshot.png)

## Stack

- Python, pandas, numpy — data cleaning, aggregation, outlier detection, forecast
- React + Vite — static dashboard, fetches a static `summary.json`

## How it works

`analysis/transactions.csv` is a deliberately messy sample dataset (currency
symbols in amounts, missing categories, duplicate rows, an inconsistent date
format, and a few outlier purchases). `analysis/analyze.py` cleans it with
pandas, computes per-category/per-month totals and per-category z-scores with
numpy, fits a linear forecast for next month's spend, and writes
`web/public/summary.json`. The React app fetches that file on load and renders
summary cards, a category table, a month-by-month bar chart (plain styled
`<div>`s, no chart library), and a filterable outlier list.

## Run it

```bash
python analysis/analyze.py
npm --prefix web run dev
```

Then open `http://localhost:5173`. Re-run the first command any time
`transactions.csv` changes and refresh the browser to see updated numbers.
