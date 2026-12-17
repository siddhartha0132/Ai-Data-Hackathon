# Instructions for Claude Code (Windows laptop)

You're helping team **RNG gods** finish their AI Datathon 2026 submission (BMSCE, Dept. of CSBS, with Siemens). Problem statement: **Loan Approval**.
**Deadline: Thu 17 Dec 2026, 6:00 PM IST.** The demo is Fri 18 Dec, 10 AM.

Everything is already done except one thing: **the AI Studio process file `submission/RNGGods_Process.rmp` has never been run inside AI Studio.** It was written by hand on a Mac, where AI Studio can't run (Apple Silicon). Your job is to install AI Studio on this Windows laptop, run the process, fix it if any operator fails, and leave the team with files they can upload directly.

## Status (17 Dec 2026): tasks 1–5 are done, don't redo them
- The process runs in AI Studio 2609 with no operator fixes. Version stamps in the `.rmp` come from AI Studio's engine (not the GUI Export button).
- AI Studio numbers are in `docs/AI_Studio_Results.md`: Decision Tree 99.84%, Random Forest 99.95%, Logistic Regression 91.22%.
- Slides 6, 8 and 10, the slide 6 notes, the PDF and the demo script use those numbers. `README.md` and `work/` still show the Python reference.
- Still to check: the Google Form submission by the team leader (deadline 6:00 PM IST).

Read `README.md` for the full project context. Don't redo the analysis, the datasets or the deck. Those are final.

## Rules
- **Never add a `Co-Authored-By: Claude` trailer** (or any Claude attribution) to commits. The team doesn't want Claude listed as a contributor on this repo.
- Keep file names exactly `RNGGods_<FileType>`. The organisers require `TeamName_FileType`.
- Don't commit `run.rmp`, `run_log.txt` or the installer. They're in `.gitignore`.
- Ask the user before anything that needs their login: the Altair or Mendix account, GitHub credentials, or the Google Form.

## Task list

### 1. Is AI Studio already installed?
```powershell
Get-ChildItem "C:\Program Files", "C:\Program Files (x86)", "$env:LOCALAPPDATA" -Recurse -Filter ai-studio-batch.bat -ErrorAction SilentlyContinue | Select-Object -First 3 FullName
```
If it finds the file, skip to step 3.

### 2. Install AI Studio (official Siemens/Altair build, about 633 MB, includes its own Java)
```powershell
$dl = "$env:USERPROFILE\Downloads\aistudio-win64-install.exe"
Invoke-WebRequest "https://releases.rapidminer.com/latest/rapidminer-studio/rapidminer-studio-win64-install.exe" -OutFile $dl
(Get-AuthenticodeSignature $dl).SignerCertificate.Subject   # expect Siemens Industry Software
```
- Ask the user to double-click the installer and click through it (it needs admin rights). A silent `/S` install may work, but the GUI is safer.
- After installing, **ask the user to open AI Studio once**, accept the EULA and do any first-run sign-in or licence step. Batch mode can fail until this is done. Then close the AI Studio window.
- Run step 1 again to find `ai-studio-batch.bat`.

### 3. Run the process headless
Run these from the repo root:
```powershell
$bat = (Get-ChildItem "C:\Program Files", "C:\Program Files (x86)", "$env:LOCALAPPDATA" -Recurse -Filter ai-studio-batch.bat -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
$csv = (Resolve-Path .\submission\RNGGods_Dataset_Raw.csv).Path
(Get-Content .\submission\RNGGods_Process.rmp -Raw) -replace 'value="RNGGods_Dataset_Raw.csv"', ('value="' + $csv + '"') | Set-Content .\run.rmp -Encoding UTF8
& $bat -f "$((Resolve-Path .\run.rmp).Path)" *> run_log.txt
Select-String -Path run_log.txt -Pattern "error","exception","unknown","finished","accuracy" | Select-Object -First 60
```
- `-f` (meaning "a file path, not a repository path") is untested. If the launcher rejects it, run `& $bat` with no arguments to see the usage, and adapt.
- The process: `Read CSV → Rename by Replacing → Trim → Generate Attributes → Nominal to Binominal → Set Role → Multiply → 3× Cross Validation (Decision Tree, Random Forest, H2O Logistic Regression) + Weight by Information Gain`.

### 4. If an operator fails, fix it in `submission/RNGGods_Process.rmp` itself
Keep the same steps and outputs. Known risks, most likely first:

| Symptom | Fix |
|---|---|
| Unknown operator `h2o:logistic_regression` | Use the class name this AI Studio version uses for Logistic Regression (check its operator list or docs). As a last resort, swap in `naive_bayes`. |
| Generate Attributes refuses to overwrite `residential_assets_value` | Generate `residential_assets_fixed`, then remove the old column with `select_attributes` (invert selection) and rename it back with `rename`. |
| Unknown parameter `manually_set_positive_class` / `positive_class` | Remove those 2 parameters from the 3 Performance operators. |
| Read CSV puts everything in one column, or the types are wrong | Set `column_separators` to `,`. If needed, fill in `data_set_meta_data_information`. |
| Port name errors | Check the operator's real port names in this version and update the `<connect>` lines. |

Run step 3 again after each fix, until the log has no errors.

### 5. Get the actual numbers
Batch mode may not print the performance vectors. If they aren't in `run_log.txt`, make a **temporary** copy of `run.rmp` and add **Write CSV** or **Write** operators. Attach them to the 3 CV `performance 1` outputs (via **Performance to Data** if needed) and to the `Which Columns Matter` weights. Then run it again. Don't add these operators to the submission `.rmp`.

Compare the numbers with the Python reference, which the slides use:

| Model | Accuracy | AUC |
|---|---|---|
| Decision Tree | 99.98% | 99.98% |
| Random Forest | 99.95% | 100.00% |
| Logistic Regression | 91.22% | 96.90% |

Write the AI Studio numbers to `docs/AI_Studio_Results.md`: accuracy, precision, recall, F1 and AUC per model, the top 5 information-gain weights, the AI Studio version, and the date. If any accuracy differs by **more than 0.5 percentage points**, tell the user to update the table on **slide 6** of `submission/RNGGods_PPT.pptx`. It's a plain PowerPoint table, so they can edit it by hand; don't regenerate the deck.

### 6. Final export (needs the user, about 2 minutes in the GUI)
Ask the user to:
1. Open AI Studio → **File → Import Process** → choose `submission\RNGGods_Process.rmp`
2. Click **Read Loan CSV** → set *csv file* to `submission\RNGGods_Dataset_Raw.csv` → **Run** and check that the results appear
3. **File → Export Process** → overwrite `submission\RNGGods_Process.rmp`

This stamps the file with the real AI Studio version. Keep this process open for the demo.

### 7. Hand over
- Commit `submission/RNGGods_Process.rmp` and `docs/AI_Studio_Results.md`, then push. The user's GitHub account needs write access to `siddhartha0132/Ai-Data-Hackathon`. If the push is refused, tell the user to ask the repo owner to add them as a collaborator, or to send the 2 files directly.
- Tell the user the files to upload to the Google Form (https://forms.gle/v8t26h6TMVnbccgx5), one submission by the team leader:
  - Process file: `submission/RNGGods_Process.rmp`
  - Dataset: `submission/RNGGods_Dataset_Raw.csv` + `submission/RNGGods_Dataset_Cleaned.csv`
  - Presentation: `submission/RNGGods_PPT.pptx`
  - Track B link: leave blank (skipped)
  - Problem statement: Loan Approval (a full sentence is in `docs/4_Form_Answers.md`)
