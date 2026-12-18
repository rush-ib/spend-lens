import json
from datetime import datetime, timezone

import numpy as np
import pandas as pd

df = pd.read_csv("analysis/transactions.csv")

df["amount"] = df["amount"].astype(str).str.replace("₹", "", regex=False).str.replace(",", "", regex=False)
df["amount"] = pd.to_numeric(df["amount"], errors="coerce")

df["date"] = pd.to_datetime(df["date"], errors="coerce")
df = df.dropna(subset=["date"])

df = df.drop_duplicates()
df["category"] = df["category"].fillna("Uncategorized")

df["month"] = df["date"].dt.to_period("M").astype(str)

by_category_df = df.groupby("category")["amount"].agg(["sum", "count", "mean"]).sort_values("sum", ascending=False)
by_month_df = df.groupby("month")["amount"].sum().sort_index()

group_mean = df.groupby("category")["amount"].transform(np.mean)
group_std = df.groupby("category")["amount"].transform(np.std)
df["z"] = np.where(group_std == 0, 0, (df["amount"] - group_mean) / group_std)

outliers_df = df[df["z"].abs() > 2]

month_index = np.arange(len(by_month_df))
coeffs = np.polyfit(month_index, by_month_df.values, 1)
forecast_next_month = float(np.polyval(coeffs, len(by_month_df)))

summary = {
    "generated_at": datetime.now(timezone.utc).isoformat(),
    "total": float(df["amount"].sum()),
    "by_category": [
        {
            "category": category,
            "sum": float(row["sum"]),
            "count": int(row["count"]),
            "mean": float(row["mean"]),
        }
        for category, row in by_category_df.iterrows()
    ],
    "by_month": [
        {"month": month, "total": float(total)}
        for month, total in by_month_df.items()
    ],
    "outliers": [
        {
            "date": row["date"].strftime("%Y-%m-%d"),
            "description": row["description"],
            "category": row["category"],
            "amount": float(row["amount"]),
            "z": round(float(row["z"]), 2),
        }
        for _, row in outliers_df.iterrows()
    ],
    "forecast_next_month": round(forecast_next_month, 2),
}

with open("web/public/summary.json", "w", encoding="utf-8") as f:
    json.dump(summary, f, indent=2)

print(f"Wrote web/public/summary.json: total={summary['total']}, outliers={len(summary['outliers'])}")
