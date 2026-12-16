"""Slide charts as PNG (render identically in PowerPoint, Keynote, Google Slides, PDF).
Usage: python deck_charts.py <results.json> <out_dir>"""
import json, sys
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

R = json.load(open(sys.argv[1])); OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
TEAL, MAROON, INK, MUTED, GRID = "#0D9488", "#B42F45", "#1B1B1F", "#475569", "#E2E8F0"
plt.rcParams.update({"font.family": "Arial", "font.size": 13, "axes.edgecolor": GRID, "axes.labelcolor": MUTED,
                     "xtick.color": MUTED, "ytick.color": MUTED, "axes.spines.top": False, "axes.spines.right": False,
                     "axes.spines.left": False, "axes.titlesize": 15, "axes.titlecolor": INK, "axes.titleweight": "bold",
                     "axes.titlelocation": "left", "axes.titlepad": 14})

def save(fig, name):
    fig.tight_layout(); fig.savefig(OUT / name, dpi=220, facecolor="white"); plt.close(fig)

def pct_axis(ax, top=1.0, step=0.25):
    ax.set_ylim(0, top * 1.1); ticks = [i * step for i in range(int(top / step) + 1)]
    ax.set_yticks(ticks); ax.set_yticklabels([f"{t:.0%}" for t in ticks])
    ax.yaxis.grid(True, color=GRID); ax.set_axisbelow(True); ax.tick_params(length=0)

def labels_on(ax, bars, vals, fmt):
    for b, v in zip(bars, vals):
        ax.text(b.get_x() + b.get_width() / 2, b.get_height() + 0.015, fmt(v), ha="center", va="bottom", color=INK, fontsize=12)

M = R["models"]; CL = R["cleaning"]

# Slide 6: accuracy by model (horizontal bars, zoomed axis stated in the label)
names = ["Logistic Regression", "Random Forest", "Decision Tree"]
acc = [M[n]["accuracy"] for n in names]
fig, ax = plt.subplots(figsize=(5.8, 4.4))
bars = ax.barh(names, acc, color=[MAROON, TEAL, TEAL], height=0.55, edgecolor="white", linewidth=2)
for b, v in zip(bars, acc):
    ax.text(v - 0.4, b.get_y() + b.get_height() / 2, f"{v:.2f}%", ha="right", va="center", color="white", fontsize=13, fontweight="bold")
ax.set_xlim(85, 100); ax.set_xticks([85, 90, 95, 100]); ax.set_xticklabels(["85%", "90%", "95%", "100%"])
ax.xaxis.grid(True, color=GRID); ax.set_axisbelow(True); ax.tick_params(length=0, axis="both"); ax.tick_params(axis="y", labelcolor=INK, labelsize=13)
ax.set_title("Accuracy, 10-fold cross-validation"); ax.set_xlabel("axis starts at 85%", fontsize=10)
save(fig, "s6_models.png")

# Slide 7: approval by CIBIL band
bands = list(CL["band_rate"].keys()); vals = [v / 100 for v in CL["band_rate"].values()]
fig, ax = plt.subplots(figsize=(8.2, 4.9))
bars = ax.bar(bands, vals, color=[MAROON] * 4 + [TEAL] * 6, width=0.72, edgecolor="white", linewidth=2)
labels_on(ax, bars, vals, lambda v: f"{v:.0%}")
ax.axvline(3.5, color=INK, lw=1.2, ls=(0, (4, 3)))
ax.text(3.35, 0.62, "CIBIL 550\ncut-off", ha="right", color=INK, fontsize=12, fontweight="bold")
pct_axis(ax); ax.tick_params(axis="x", labelsize=11, labelcolor=INK); ax.set_xlabel("CIBIL score band")
ax.set_title("Share of loans approved, by CIBIL score band")
save(fig, "s7_cibil.png")

# Slide 8: feature importance
nice = {"cibil_score": "CIBIL score", "loan_term": "Loan term", "loan_to_income": "Loan-to-income", "asset_coverage": "Asset coverage",
        "total_assets": "Total assets", "loan_amount": "Loan amount", "luxury_assets_value": "Luxury assets",
        "commercial_assets_value": "Commercial assets", "bank_asset_value": "Bank assets", "residential_assets_value": "Residential assets",
        "income_annum": "Annual income", "no_of_dependents": "Dependents", "education": "Education", "self_employed": "Self-employed"}
imp = list(R["rf_importance"].items())[:8][::-1]
fig, ax = plt.subplots(figsize=(7.2, 5.0))
bars = ax.barh([nice[k] for k, _ in imp], [v for _, v in imp], color=TEAL, height=0.6, edgecolor="white", linewidth=2)
for b, (_, v) in zip(bars, imp):
    ax.text(v + 0.01, b.get_y() + b.get_height() / 2, f"{v:.0%}" if v >= 0.01 else "<1%", va="center", color=INK, fontsize=12)
ax.set_xlim(0, 0.95); ax.set_xticks([]); ax.spines["bottom"].set_visible(False)
ax.tick_params(axis="y", length=0, labelcolor=INK, labelsize=13)
ax.set_title("Random Forest feature importance (top 8)")
save(fig, "s8_importance.png")

# Slide 9: low-CIBIL approval by term
lt = CL["low_cibil_term_rate"]; terms = [f"{k} yr" for k in lt]; tv = [v / 100 for v in lt.values()]
fig, ax = plt.subplots(figsize=(6.6, 4.9))
bars = ax.bar(terms, tv, color=[TEAL if v > 0 else MAROON for v in tv], width=0.68, edgecolor="white", linewidth=2)
labels_on(ax, bars, tv, lambda v: f"{v:.0%}")
pct_axis(ax, top=0.75); ax.tick_params(axis="x", labelsize=11, labelcolor=INK); ax.set_xlabel("Loan term")
ax.set_title("Approval rate when CIBIL is below 550")
save(fig, "s9_term.png")
print("charts ok")
