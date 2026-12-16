"""RNG gods - AI Datathon 2026 - Loan Approval.
Mirrors the AI Studio process (RNGGods_Process.rmp) in Python so every number on the slides is reproducible.
Usage: python analysis.py <raw_csv> <out_dir>
"""
import json, sys, shutil
from pathlib import Path
import numpy as np, pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.model_selection import StratifiedKFold, cross_validate, cross_val_predict
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import confusion_matrix
from sklearn.feature_selection import mutual_info_classif

raw_path, out = Path(sys.argv[1]), Path(sys.argv[2])
sub, charts = out / "submission", out / "work" / "charts"
charts.mkdir(parents=True, exist_ok=True); sub.mkdir(parents=True, exist_ok=True)

# ---------- 1. Load + clean (same steps as the .rmp) ----------
raw = pd.read_csv(raw_path)
log = {"rows": len(raw), "cols": raw.shape[1]}
df = raw.copy()
log["headers_with_spaces"] = int(sum(c != c.strip() for c in df.columns))
df.columns = df.columns.str.strip()                                   # Rename by Replacing
cat = ["education", "self_employed", "loan_status"]
log["text_values_with_spaces"] = int(sum(df[c].str.startswith(" ").sum() for c in cat))
for c in cat: df[c] = df[c].str.strip()                               # Trim
log["missing"] = int(df.isna().sum().sum())
log["duplicates"] = int(df.drop(columns="loan_id").duplicated().sum())
log["negative_residential"] = int((df.residential_assets_value < 0).sum())
df["residential_assets_value"] = df.residential_assets_value.clip(lower=0)  # Generate Attributes: fix impossible negatives
assets = ["residential_assets_value", "commercial_assets_value", "luxury_assets_value", "bank_asset_value"]
df["total_assets"] = df[assets].sum(axis=1)                           # Feature engineering
df["loan_to_income"] = (df.loan_amount / df.income_annum).round(3)
df["asset_coverage"] = (df.total_assets / df.loan_amount).round(3)
df.to_csv(sub / "RNGGods_Dataset_Cleaned.csv", index=False)
shutil.copy(raw_path, sub / "RNGGods_Dataset_Raw.csv")
log["approved"] = int((df.loan_status == "Approved").sum()); log["rejected"] = int((df.loan_status == "Rejected").sum())

# ---------- 2. Models (10-fold stratified CV, same settings as the .rmp) ----------
y = (df.loan_status == "Approved").astype(int)
X = df.drop(columns=["loan_id", "loan_status"]).copy()
X["education"] = (X.education == "Graduate").astype(int)
X["self_employed"] = (X.self_employed == "Yes").astype(int)
cv = StratifiedKFold(n_splits=10, shuffle=True, random_state=42)
models = {
    "Decision Tree": DecisionTreeClassifier(criterion="entropy", max_depth=10, min_samples_leaf=2, random_state=42),
    "Random Forest": RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42, n_jobs=-1),
    "Logistic Regression": make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000)),
}
scoring = {"accuracy": "accuracy", "precision": "precision", "recall": "recall", "f1": "f1", "auc": "roc_auc"}
res = {}
for name, m in models.items():
    s = cross_validate(m, X, y, cv=cv, scoring=scoring)
    pred = cross_val_predict(m, X, y, cv=cv)
    tn, fp, fn, tp = confusion_matrix(y, pred).ravel()
    res[name] = {k: round(float(s[f"test_{k}"].mean()) * 100, 2) for k in scoring} | {
        "acc_std": round(float(s["test_accuracy"].std()) * 100, 2),
        "cm": {"tp": int(tp), "fn": int(fn), "fp": int(fp), "tn": int(tn)}}
    print(name, res[name])

# Ablation: what if the bank had no credit score?
Xn = X.drop(columns="cibil_score")
abl = {}
for name, m in models.items():
    abl[name] = round(float(cross_validate(m, Xn, y, cv=cv, scoring="accuracy")["test_score"].mean()) * 100, 2)
print("without CIBIL:", abl)

# Feature importance (Random Forest) + information gain (mirrors Weight by Information Gain)
rf = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42, n_jobs=-1).fit(X, y)
imp = pd.Series(rf.feature_importances_, index=X.columns).sort_values(ascending=False)
mi = pd.Series(mutual_info_classif(X, y, random_state=42), index=X.columns).sort_values(ascending=False)

# Rule extraction for Mendix (depth-3 tree), evaluated with CV too
small = DecisionTreeClassifier(max_depth=3, random_state=42)
small_acc = float(cross_validate(small, X, y, cv=cv, scoring="accuracy")["test_score"].mean()) * 100
rules = export_text(small.fit(X, y), feature_names=list(X.columns))
print(rules, "depth-3 CV acc", round(small_acc, 2))

# Simple business rule tables
bands = pd.cut(df.cibil_score, [299, 400, 450, 500, 549, 600, 650, 700, 750, 800, 900],
               labels=["300-400", "401-450", "451-500", "501-549", "550-600", "601-650", "651-700", "701-750", "751-800", "801-900"])
band_rate = (df.assign(b=bands).groupby("b", observed=True).loan_status.apply(lambda s: (s == "Approved").mean() * 100)).round(1)
lo = df[df.cibil_score < 550]
lo_term = (lo.groupby("loan_term").loan_status.apply(lambda s: (s == "Approved").mean() * 100)).round(1)
log.update({"band_rate": band_rate.to_dict(), "low_cibil_term_rate": {int(k): v for k, v in lo_term.items()},
            "hi_cibil_rate": round(float((df[df.cibil_score >= 550].loan_status == "Approved").mean() * 100), 1),
            "lo_cibil_rate": round(float((lo.loan_status == "Approved").mean() * 100), 1),
            "n_hi": int((df.cibil_score >= 550).sum()), "n_lo": int(len(lo))})

json.dump({"cleaning": log, "models": res, "no_cibil": abl, "rf_importance": imp.round(4).to_dict(),
           "info_gain": mi.round(4).to_dict(), "depth3_cv_acc": round(small_acc, 2), "depth3_rules": rules},
          open(out / "work" / "results.json", "w"), indent=2)

# ---------- 3. Charts (static PNG for slides; palette = dataviz reference slots) ----------
BLUE, ORANGE, INK, MUTED, GRID = "#257de0", "#f47230", "#191919", "#666666", "#e6e6e6"
plt.rcParams.update({"font.family": "Helvetica", "font.size": 13, "axes.edgecolor": GRID, "axes.labelcolor": MUTED,
                     "xtick.color": MUTED, "ytick.color": MUTED, "axes.spines.top": False, "axes.spines.right": False,
                     "axes.spines.left": False, "figure.dpi": 200})

def save(fig, name):
    fig.tight_layout(); fig.savefig(charts / name, transparent=False, facecolor="white"); plt.close(fig)

# A. Approval rate by CIBIL band - the cliff at 550
fig, ax = plt.subplots(figsize=(9, 4.6))
cols = [ORANGE if i < 4 else BLUE for i in range(len(band_rate))]
bars = ax.bar(band_rate.index.astype(str), band_rate.values, color=cols, width=0.72, edgecolor="white", linewidth=2)
for b, v in zip(bars, band_rate.values):
    ax.text(b.get_x() + b.get_width() / 2, v + 1.5, f"{v:.0f}%", ha="center", va="bottom", color=INK, fontsize=11)
ax.axvline(3.5, color=INK, lw=1.2, ls=(0, (4, 3)))
ax.text(3.35, 55, "CIBIL 550\ncut-off", color=INK, fontsize=12, fontweight="bold", ha="right")
ax.set_ylim(0, 110); ax.set_yticks([0, 25, 50, 75, 100]); ax.set_yticklabels([f"{t}%" for t in [0, 25, 50, 75, 100]])
ax.yaxis.grid(True, color=GRID); ax.set_axisbelow(True); ax.tick_params(axis="x", labelsize=10.5, length=0)
ax.set_xlabel("CIBIL score band"); ax.set_ylabel("Loans approved")
save(fig, "cibil_cliff.png")

# B. Feature importance (Random Forest), top 8
top = imp.head(8)[::-1] * 100
labels = {"cibil_score": "CIBIL score", "loan_term": "Loan term", "loan_to_income": "Loan-to-income",
          "asset_coverage": "Asset coverage", "loan_amount": "Loan amount", "income_annum": "Annual income",
          "total_assets": "Total assets", "luxury_assets_value": "Luxury assets", "bank_asset_value": "Bank assets",
          "residential_assets_value": "Residential assets", "commercial_assets_value": "Commercial assets",
          "no_of_dependents": "Dependents", "education": "Education", "self_employed": "Self-employed"}
fig, ax = plt.subplots(figsize=(8, 4.6))
bars = ax.barh([labels[i] for i in top.index], top.values, color=BLUE, height=0.62, edgecolor="white", linewidth=2)
for b, v in zip(bars, top.values):
    ax.text(v + 1, b.get_y() + b.get_height() / 2, f"{v:.1f}%", va="center", color=INK, fontsize=11)
ax.set_xlim(0, max(top.values) * 1.15); ax.xaxis.grid(True, color=GRID); ax.set_axisbelow(True)
ax.tick_params(axis="y", length=0, labelcolor=INK); ax.set_xlabel("Share of Random Forest decisions (importance)")
save(fig, "feature_importance.png")

# C. Low-CIBIL applicants: approval by loan term
fig, ax = plt.subplots(figsize=(8, 4.2))
bars = ax.bar([f"{t} yr" for t in lo_term.index], lo_term.values,
              color=[BLUE if t <= 4 else ORANGE for t in lo_term.index], width=0.68, edgecolor="white", linewidth=2)
for b, v in zip(bars, lo_term.values):
    ax.text(b.get_x() + b.get_width() / 2, v + 1.5, f"{v:.0f}%", ha="center", va="bottom", color=INK, fontsize=11)
ax.set_ylim(0, 100); ax.set_yticks([0, 25, 50, 75]); ax.set_yticklabels(["0%", "25%", "50%", "75%"])
ax.yaxis.grid(True, color=GRID); ax.set_axisbelow(True); ax.tick_params(axis="x", length=0)
ax.set_xlabel("Loan term (CIBIL below 550 only)"); ax.set_ylabel("Loans approved")
save(fig, "low_cibil_term.png")
print("done")
