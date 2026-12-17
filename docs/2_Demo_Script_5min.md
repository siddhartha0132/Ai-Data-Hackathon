# 5-minute demo script: RNG gods, Loan Approval

Fri 18 Dec, 10 AM, CSBS Lab. Before the session, have two things open: the deck (slide 1) and AI Studio with the process **already run once**.
Split the talking between 2–3 people. Suggested split: **A** = slides 1–5, **B** = AI Studio demo + slides 6–8, **C** = slide 9, rule walk-through and close.

| Time | Who | On screen | Say (short version; full notes are in the PPT speaker notes) |
|---|---|---|---|
| 0:00 | A | Slide 1 | "When a bank says yes or no to a loan, what actually decides it? We analysed 4,269 real Kaggle loan applications in Siemens AI Studio." |
| 0:20 | A | Slides 2–3 | "11 facts per applicant: income, loan, CIBIL, assets. 62% approved, so we used stratified folds." |
| 0:50 | A | Slide 4 | "The data *looked* clean but wasn't. Every text value had a hidden space, 12 column names did too, and 28 rows had negative assets. We fixed all of it and added 3 features." |
| 1:30 | A → B | Slide 5, then **switch to AI Studio** | "Here's the process." Click Read CSV → Trim → Generate Attributes, so judges see the real operators. Click **Run**. |
| 2:10 | B | AI Studio Results | Show the 3 PerformanceVector tabs: "Tree 99.8, Forest 99.9, Logistic Regression 91." Open the **Tree** tab: "The very first split is CIBIL at 550." |
| 2:40 | B | Slide 6 | "Trees win because the bank's rule is a cut-off. We pick the Decision Tree because a person can read it." |
| 3:00 | B | Slides 7–8 | "Below 550: 10% approved. Above: 99.5%. And when we *removed* CIBIL, accuracy fell to 61%, worse than approving everyone." |
| 3:35 | C | Slide 9 | "Below 550 there's one way in: a 2–4 year loan. The whole model fits in 3 rules at 99.9%." |
| 3:55 | C | Slide 9 (rules card) | Walk 2 applicants through the rules: case 3 (CIBIL 547, 2-yr loan → approved) and case 4 (CIBIL 417, 8-yr loan → rejected). "Same low score, and the term decides it." |
| 4:30 | C | Slide 10 | "Takeaways: CIBIL is the gate, simple beats complex, and 3 rules explain every decision. Limitation: the dataset looks rule-generated, so we'd validate on real bank data. Thank you." |

## Rule walk-through cases (real rows from the dataset)

| # | CIBIL | Term (yr) | Income (Rs) | Loan (Rs) | Total assets (Rs) | Expected |
|---|---|---|---|---|---|---|
| 1 | 778 | 12 | 96,00,000 | 2,99,00,000 | 5,07,00,000 | Approved (rule 1) |
| 2 | 693 | 20 | 27,00,000 | 1,01,00,000 | 92,00,000 | Rejected (rule 2: assets below loan) |
| 3 | 547 | 2 | 29,00,000 | 1,12,00,000 | 2,54,00,000 | Approved (rule 3: short term) |
| 4 | 417 | 8 | 41,00,000 | 1,22,00,000 | 1,70,00,000 | Rejected (rule 3: long term) |

## Likely judge questions

- **"99.9% looks too good. Is there leakage?"** No. loan_id is set to the *id* role, so the models ignore it. Every number comes from 10-fold cross-validation. The removing-CIBIL test shows exactly where the accuracy comes from. The dataset simply follows near-deterministic rules, which we point out ourselves as a limitation.
- **"Why not just use Random Forest?"** It is only 0.11 points ahead, and a rejected applicant deserves a reason. A tree gives one; 100 trees don't.
- **"Why did Logistic Regression do worse?"** It fits one smooth line through the data. A hard cut-off at 550 isn't a smooth line.
- **"Is the dataset real?"** It's a public Kaggle dataset (architsharma01, Indian context). Its rules are suspiciously clean, which is why we flag the loan-to-income quirk in rule 3.
- **"Why keep the outliers?"** High asset values are wealthy applicants, not typos. Tree models aren't hurt by them.
