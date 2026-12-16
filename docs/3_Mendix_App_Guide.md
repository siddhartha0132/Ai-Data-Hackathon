# Track B: "Loan Check" Mendix app (about 45–60 min)

Goal from the flyer: "enter values, see the result". The app runs the 3 rules our depth-3 Decision Tree learned (99.9% cross-validated accuracy). The model's logic is copied into a microflow, so no API or ML runtime is needed.

## 1. Create the app
1. Open Mendix Studio Pro (or https://sprintr.home.mendix.com) → **Create app** → **Blank Web App** → name it `RNGGods_LoanCheck`.

## 2. Domain model: one non-persistable entity
**App Explorer → MyFirstModule → Domain model.** Add an entity `LoanApplication`. Untick *Persistable*, because nothing needs saving.

| Attribute | Type |
|---|---|
| CibilScore | Integer |
| LoanTermYears | Integer |
| AnnualIncome | Decimal |
| LoanAmount | Decimal |
| ResidentialAssets | Decimal |
| CommercialAssets | Decimal |
| LuxuryAssets | Decimal |
| BankAssets | Decimal |
| Decision | String |
| Reason | String (length 500) |

## 3. Microflow `ACT_CheckLoan` (parameter: LoanApplication)
Build it with these activities, in order:

1. **Create variable** `TotalAssets` (Decimal) =
   `$LoanApplication/ResidentialAssets + $LoanApplication/CommercialAssets + $LoanApplication/LuxuryAssets + $LoanApplication/BankAssets`
2. **Create variable** `LoanToIncome` (Decimal) =
   `if $LoanApplication/AnnualIncome > 0 then $LoanApplication/LoanAmount div $LoanApplication/AnnualIncome else 0`
3. **Create variable** `AssetCoverage` (Decimal) =
   `if $LoanApplication/LoanAmount > 0 then $TotalAssets div $LoanApplication/LoanAmount else 0`
4. **Decision** `$LoanApplication/CibilScore >= 550`
   - **true** → **Decision** `$AssetCoverage > 1.01`
     - true → **Change object**: Decision = `'APPROVED'`, Reason = `'CIBIL is 550 or above and your assets cover the loan.'`
     - false → Decision = `'REJECTED'`, Reason = `'Good CIBIL, but total assets are less than the loan amount.'`
   - **false** → **Decision** `$LoanApplication/LoanTermYears <= 4 and $LoanToIncome > 2.99`
     - true → Decision = `'APPROVED'`, Reason = `'CIBIL is below 550, but a short loan term (4 years or less) was accepted.'`
     - false → Decision = `'REJECTED'`, Reason = `'CIBIL is below 550. Improve it to 550+, or ask for a loan term of 4 years or less.'`
5. In every Change object, tick **Refresh in client**. Merge all branches into one **End event**.

## 4. Page `LoanCheck_Page`
1. Create a microflow `ACT_OpenLoanCheck`: **Create object** LoanApplication → **Show page** `LoanCheck_Page`. Set it as the **home page** (App → Navigation → Default home page).
2. On the page, add a **Data view** (data source = page parameter LoanApplication). Inside it:
   - Text boxes for the 8 input attributes. Label them in plain English, e.g. "CIBIL score (300–900)" and "Annual income (Rs)".
   - A **Button** "Check my loan" → On click: call microflow `ACT_CheckLoan`.
   - A **Text** widget showing `{Decision}` in large, bold type, and a second Text widget showing `{Reason}`.
   - Optional: dynamic classes so APPROVED shows green and REJECTED shows red (`if $currentObject/Decision = 'APPROVED' then 'text-success' else 'text-danger'`).
3. Add a header text: "Loan Check by RNG gods. Rules learned in Siemens AI Studio from 4,269 applications (99.9% accuracy)."

## 5. Publish and get the link
Click **Publish** (top-right) to deploy to the free Mendix Cloud. Copy the app URL, open it in a private window to confirm it works without login, and paste it into the form's **Track B** field.

## 6. Test before submitting
Use the 4 cases in `2_Demo_Script_5min.md`. They're real rows, and each one hits a different rule.
