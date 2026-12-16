# Run RNGGods_Process.rmp in AI Studio (about 15 minutes)

You need: Siemens AI Studio / Altair AI Studio (RapidMiner) installed, plus `RNGGods_Dataset_Raw.csv` and `RNGGods_Process.rmp` from the `submission` folder.

## A. Open and run

1. Open AI Studio. Go to **File → Import Process…** and choose `RNGGods_Process.rmp`.
   (Or drag the file onto the Design canvas.)
2. Click the first operator, **Read Loan CSV**. In the Parameters panel on the right, click the folder icon next to **csv file** and choose `RNGGods_Dataset_Raw.csv`.
3. Press **Run** (the blue ▶ button, or F11). The run takes about 10–30 seconds.
4. The Results view opens with 6 tabs:

| Result | What it is | What to show the judges |
|---|---|---|
| ExampleSet | cleaned data | Clean column names, no leading spaces, 3 new columns at the end |
| Tree | Decision Tree model | Root split on `cibil_score` at about 550 |
| PerformanceVector (DT) | Decision Tree, 10-fold | Accuracy ≈ 99.9% |
| PerformanceVector (RF) | Random Forest, 10-fold | Accuracy ≈ 99.9% |
| PerformanceVector (LR) | Logistic Regression | Accuracy ≈ 91% |
| AttributeWeights | information gain | `cibil_score` at the top, far ahead of the rest |

5. **Save the process again from AI Studio** with **File → Export Process…** as `RNGGods_Process.rmp`, and upload *that* version. It then carries your AI Studio version number and your file path.
6. Take 3 screenshots for your own backup: the process canvas, the 3 accuracy numbers, and the tree.

Python reference numbers (the slides use these). AI Studio's decimals may differ slightly. If they do, update slide 6 by hand or just read out your numbers in the demo.

| Model | Accuracy | AUC |
|---|---|---|
| Decision Tree | 99.98% | 99.98% |
| Random Forest | 99.95% | 100.00% |
| Logistic Regression | 91.22% | 96.90% |

## B. If an operator shows a red error

I wrote the `.rmp` by hand because AI Studio isn't installed on this Mac, so it has never been run inside AI Studio. Every operator is a standard one. If your version complains, fix just that operator:

| Problem | Fix |
|---|---|
| "Unknown operator" on Logistic Regression | Delete it inside *CV Logistic Regression*. Drag in **Logistic Regression** (or **Naive Bayes**) from the Operators panel and connect `tra → mod`. |
| Generate Attributes says the attribute already exists | Rename the first row's attribute to `residential_assets_fixed`, then add **Select Attributes** after it to drop the old `residential_assets_value`. |
| Performance asks for a positive class | In each **Performance** operator, set positive class = `Approved`. |
| Read CSV reads everything as one column | In **Read Loan CSV**, set column separators to `,` |
| A port is disconnected | Drag from the output port (right side) to the input port (left side) as in the flow below. |

## C. Build it from scratch if import fails (about 20 min, drag and drop)

Connect the operators left to right. Search each name in the Operators panel:

1. **Read CSV**: csv file = raw CSV. Use the Import Configuration Wizard and tick *first row as names*.
2. **Rename by Replacing**: attribute filter type = all; replace what = `^\s*(.*?)\s*$`; replace by = `$1`
3. **Trim**: attribute filter type = all
4. **Generate Attributes**, with 4 rows:
   - `residential_assets_value` = `if(residential_assets_value<0,0,residential_assets_value)`
   - `total_assets` = `residential_assets_value+commercial_assets_value+luxury_assets_value+bank_asset_value`
   - `loan_to_income` = `loan_amount/income_annum`
   - `asset_coverage` = `total_assets/loan_amount`
5. **Nominal to Binominal**: attribute filter type = all
6. **Set Role**: `loan_status` → label; add `loan_id` → id
7. **Multiply**: one output to each of the next 4 operators, and one to a result port
8. **Cross Validation** ×3 (number of folds = 10, sampling = stratified, local random seed 42). Double-click each one:
   - Left (training) side: Decision Tree / Random Forest (100 trees) / Logistic Regression
   - Right (testing) side: **Apply Model** → **Performance (Binominal Classification)** with accuracy, AUC, precision, recall and F-measure ticked
9. **Weight by Information Gain** on the 4th Multiply output
10. Connect the performance outputs, the tree model and the weights to the result ports on the right edge, then Run.

## D. 2-minute backup: Auto Model

If time runs out: **Auto Model** tab → select the cleaned CSV (`RNGGods_Dataset_Cleaned.csv`) → Predict `loan_status` → select Decision Tree, Random Forest and Logistic Regression → Run. Then **Open Process** turns it into a normal process you can export as the `.rmp`.
