# Google Form: what to fill (deadline Thu 17 Dec 2026, 6:00 PM)

The team leader submits once. You can edit later from the confirmation email until the deadline.

| Form field | Answer / file |
|---|---|
| Email | your BMSCE account (tick "Record …") |
| Select your team | **RNG gods – <leader name>** from the dropdown |
| Team leader – USN | leader's USN |
| Problem statement | **Loan Approval** (text below if it's a free-text box) |
| Process file (.rmp), 1 file | `RNGGods_Process.rmp`. Use the version re-exported from AI Studio after a successful run. |
| Dataset, up to 5 files | `RNGGods_Dataset_Raw.csv` + `RNGGods_Dataset_Cleaned.csv` |
| Presentation, 1 file | `RNGGods_PPT.pptx` (or `RNGGods_PPT.pdf` if you're worried about fonts) |
| Track B link (optional) | leave blank (we did Track A only) |

## Problem statement (if a sentence is needed)
Loan Approval: predict whether a loan application is Approved or Rejected from 11 applicant details (income, loan amount and term, CIBIL score, assets, education, employment) in 4,269 Kaggle records. We clean the data, compare Decision Tree, Random Forest and Logistic Regression in Siemens AI Studio with 10-fold cross-validation, and explain which factors drive approval.
