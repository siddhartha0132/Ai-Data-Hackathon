# AI Studio results

- **Tool:** Siemens / Altair AI Studio, build 2609.0000.0002 (Windows, batch mode)
- **Date:** 17 Dec 2026
- **Process:** `submission/RNGGods_Process.rmp`, run with no operator changes
- **Validation:** 10-fold stratified cross-validation, seed 42, 4,269 applications, positive class `Approved`

## Models

| Model | Accuracy | Precision | Recall | F1 | AUC |
|---|---|---|---|---|---|
| Decision Tree | 99.84% | 99.74% | 100.00% | 99.87% | 99.86% |
| Random Forest (100 trees) | 99.95% | 99.96% | 99.96% | 99.96% | 100.00% |
| Logistic Regression | 91.22% | 92.85% | 93.07% | 92.95% | 96.84% |

## Difference from the Python reference (accuracy)

| Model | Python | AI Studio | Difference |
|---|---|---|---|
| Decision Tree | 99.98% | 99.84% | -0.14 points |
| Random Forest | 99.95% | 99.95% | 0.00 points |
| Logistic Regression | 91.22% | 91.22% | 0.00 points |

All differences are within 0.5 points. In AI Studio the Random Forest scores slightly higher than the Decision Tree.

## Top 5 information-gain weights (normalised)

| Column | Weight |
|---|---|
| `cibil_score` | 1.0000 |
| `loan_term` | 0.0358 |
| `asset_coverage` | 0.0100 |
| `loan_to_income` | 0.0086 |
| `total_assets` | 0.0032 |
