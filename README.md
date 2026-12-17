# Ai-Data-Hackathon

**Team RNG gods · AI Datathon 2026 · Dept. of CSBS, BMSCE (with Siemens)**
Problem statement: **Loan Approval**. Track A (Siemens AI Studio / RapidMiner). Track B (Mendix) skipped.

| | |
|---|---|
| Submission deadline | **Thu 17 Dec 2026, 6:00 PM** (Google Form, team leader only, no late entries) |
| Demo | Fri 18 Dec 2026, 10 AM, CSBS Lab, 6th floor, PJA Block (5 minutes) |
| Form | https://forms.gle/v8t26h6TMVnbccgx5 |
| Help files | https://drive.google.com/drive/folders/1BeLJZj1sicmzAO1CXhsCDxu0tB9DSQ19 |

---

## For the teammate on Windows (with Claude Code)

1. `git clone https://github.com/siddhartha0132/Ai-Data-Hackathon.git` and `cd Ai-Data-Hackathon`
2. Start Claude Code in that folder and say:
   > **Follow CLAUDE.md: install AI Studio, run and fix RNGGods_Process.rmp, and give me the final files to upload.**
3. Claude reads [`CLAUDE.md`](CLAUDE.md). It downloads the official AI Studio Windows installer, runs the process headless, fixes any failing operator, and records the real numbers in `docs/AI_Studio_Results.md`.
4. You do 3 manual steps when Claude asks:
   - click through the installer
   - open AI Studio once to accept the licence
   - at the end, use Import → Run → Export Process in the GUI, so the `.rmp` carries the real AI Studio version
5. To push the results, your GitHub account needs collaborator access to this repo. Otherwise just send the `.rmp` back.

---

## What to upload (all in `submission/`)

| Form field | File |
|---|---|
| Process file (.rmp), 1 file | `RNGGods_Process.rmp`. Open it in AI Studio, set the CSV path, run it, then **File → Export Process** and upload that copy. |
| Dataset, up to 5 files | `RNGGods_Dataset_Raw.csv` (original Kaggle file) + `RNGGods_Dataset_Cleaned.csv` |
| Presentation (8–10 slides) | `RNGGods_PPT.pptx` (10 slides, speaker notes included) or `RNGGods_PPT.pdf` |
| Track B link | leave blank (skipped) |
| Problem statement | Loan Approval. Full sentence in `docs/4_Form_Answers.md` |

> ✅ The `.rmp` was run in Siemens AI Studio 2609 on 17 Dec 2026 with no changes needed. The deck uses the AI Studio numbers.

---

## Results: Siemens AI Studio 2609 (10-fold stratified cross-validation, 4,269 applications)

| Model | Accuracy | Precision | Recall | F1 | AUC | Wrong |
|---|---|---|---|---|---|---|
| **Decision Tree** | **99.84%** | 99.74% | 100.00% | 99.87% | 99.86% | 7 |
| Random Forest (100 trees) | 99.95% | 99.96% | 99.96% | 99.96% | 100.00% | 2 |
| Logistic Regression | 91.22% | 92.85% | 93.07% | 92.95% | 96.84% | 375 |

These come from the AI Studio run (details: `docs/AI_Studio_Results.md`). The Python cross-check in `work/` agrees within 0.15 points (Decision Tree 99.98%, Random Forest 99.95%, Logistic Regression 91.22%).

**Key insights**
1. **CIBIL 550 is a cliff.** Below 550, 10.4% are approved; at 550 or above, 99.5%. "CIBIL ≥ 550 → approve" alone is right 95.4% of the time.
2. **Without CIBIL, every model drops to about 61%,** which is worse than approving everyone (62.2%). Income, loan amount, education and dependents have zero information gain.
3. **Low score? Only a short loan gets through.** Below 550, only 2–4 year terms were ever approved (48–57%); 6 years or longer: 0%.
4. **The whole model fits in 3 rules (99.9%):**
   - CIBIL ≥ 550 and total assets > loan amount → **Approve**
   - CIBIL ≥ 550 and total assets ≤ loan amount → **Reject**
   - CIBIL < 550 → **Approve** only if term ≤ 4 years and loan > 3× income; otherwise **Reject**
5. Limitation: the dataset looks rule-generated. Rule 3 rewards a *higher* loan-to-income ratio, which no real bank would do. Say this openly in the demo.

## Data cleaning (done inside the .rmp)

| Issue found | Count | AI Studio operator |
|---|---|---|
| Column names with a leading space (`" cibil_score"`) | 12 | Rename by Replacing (`^\s*(.*?)\s*$` → `$1`) |
| Text values with a leading space (`" Approved"`) | 12,807 | Trim |
| Negative `residential_assets_value` (-1,00,000) | 28 | Generate Attributes → set to 0 |
| Missing values / duplicates | 0 / 0 | checked |
| New features | 3 | Generate Attributes: `loan_to_income`, `total_assets`, `asset_coverage` |

Process flow: `Read CSV → Rename by Replacing → Trim → Generate Attributes → Nominal to Binominal → Set Role (label = loan_status, id = loan_id) → Multiply → 3 × Cross Validation (Decision Tree / Random Forest / Logistic Regression) + Weight by Information Gain`

---

## Run it on Windows

### Option 1: AI Studio window (use this for the demo)
1. Open AI Studio → **File → Import Process…** → choose `submission\RNGGods_Process.rmp`
2. Click **Read Loan CSV** → in Parameters, click the folder icon next to *csv file* → choose `submission\RNGGods_Dataset_Raw.csv`
3. Press **Run** (F11). Check the results: 3 PerformanceVectors (≈99.9 / 99.9 / 91), the Tree tab (root split on `cibil_score`), and AttributeWeights.
4. **File → Export Process…** → save as `RNGGods_Process.rmp` → upload this file.

### Option 2: command line (PowerShell), a quick check that it runs without errors
Run these from the repo folder:

```powershell
# 1. Find AI Studio's batch launcher
$bat = (Get-ChildItem "C:\Program Files" -Recurse -Filter ai-studio-batch.bat -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
$bat

# 2. Make a copy of the process that points to the CSV on this PC
$csv = (Resolve-Path .\submission\RNGGods_Dataset_Raw.csv).Path
(Get-Content .\submission\RNGGods_Process.rmp -Raw) -replace 'value="RNGGods_Dataset_Raw.csv"', ('value="' + $csv + '"') | Set-Content .\run.rmp -Encoding UTF8

# 3. Run it headless and save the log (close the AI Studio window first)
& $bat -f "$((Resolve-Path .\run.rmp).Path)" *> run_log.txt
Select-String -Path run_log.txt -Pattern "error","exception","unknown","finished" | Select-Object -First 40
```

No `error` or `exception` lines means the process is valid. If an operator fails, see the fix table in `docs/1_Run_in_AI_Studio.md`.

Don't upload `run.rmp`, because it contains your local path. Upload the copy exported from AI Studio (Option 1, step 4).

### Re-create the numbers, charts and deck (optional, needs Python 3.12 + Node 18+)

```powershell
cd work
python -m venv .venv
.\.venv\Scripts\pip install pandas scikit-learn matplotlib
.\.venv\Scripts\python analysis.py ..\submission\RNGGods_Dataset_Raw.csv ..
.\.venv\Scripts\python deck_charts.py results.json charts_deck
```

---

## Repo layout

```
submission/   files to upload (rmp, raw + cleaned CSV, PPTX, PDF)
docs/         1_Run_in_AI_Studio · 2_Demo_Script_5min · 4_Form_Answers
work/         analysis.py (cleaning + models, mirrors the .rmp) · deck_charts.py · build_deck.js · results.json · charts
```

## Before the deadline
- [x] Teammate on Windows ran the `.rmp` in AI Studio; results are in `docs/AI_Studio_Results.md`
- [x] Slide 6 updated to the AI Studio numbers
- [ ] Team leader submits the form with name + USN, before **Thu 17 Dec, 6:00 PM**
- [ ] Demo day: deck + AI Studio (already run once) open; follow `docs/2_Demo_Script_5min.md`

Dataset: Kaggle "Loan Approval Prediction Dataset" (architsharma01), 4,269 rows × 13 columns.
