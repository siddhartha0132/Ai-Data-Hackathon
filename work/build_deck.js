// RNG gods - AI Datathon 2026 - Loan Approval deck
// usage: node build_deck.js <results.json> <out.pptx>
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa6");
let applyTheme = async () => {}; // optional theme-colour step; set APPLY_THEME_JS to a copy of apply_theme.js to enable
try { if (process.env.APPLY_THEME_JS) ({ applyTheme } = require(process.env.APPLY_THEME_JS)); } catch (e) {}

const R = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const OUT = process.argv[3];

const HEX = { ink: "1B1B1F", maroon: "7A1C2B", deep: "3A0B14", teal: "0F766E", amber: "C2410C", slate: "475569",
  muted: "64748B", grid: "E2E8F0", tint: "F4F6F8", white: "FFFFFF", tealTint: "E6F2F1", maroonTint: "F6E9EB" };
const THEME = {
  name: "RNG gods Loan", headFontFace: "Cambria", bodyFontFace: "Calibri",
  colors: { dk1: HEX.ink, lt1: HEX.white, dk2: HEX.deep, lt2: HEX.tint, accent1: HEX.maroon, accent2: HEX.teal,
    accent3: HEX.amber, accent4: HEX.slate, accent5: "94A3B8", accent6: HEX.muted, hlink: HEX.teal, folHlink: HEX.maroon },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.author = "RNG gods"; pres.title = "Loan Approval - RNG gods - AI Datathon 2026";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

async function icon(Comp, color) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "DARK", background: { color: HEX.deep },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.0, w: 11.7, h: 1.9, fontSize: 48, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.1, w: 11.7, h: 1.2, fontSize: 20, color: C.background2, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT", background: { color: HEX.white },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.95, fontSize: 32, bold: true, color: C.text2, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: "RNG gods  ·  AI Datathon 2026  ·  Loan Approval", options: { x: 0.6, y: 7.0, w: 8, h: 0.3, fontSize: 10, color: HEX.muted, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: HEX.muted, align: "right" },
});

const AX = { catAxisLabelColor: HEX.slate, valAxisLabelColor: HEX.slate, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
  dataLabelFontFace: "+mn-lt", catAxisLabelFontSize: 12, valAxisLabelFontSize: 11, dataLabelFontSize: 12, dataLabelColor: HEX.ink,
  valGridLine: { color: HEX.grid, size: 0.75 }, catGridLine: { style: "none" }, catAxisLineShow: false, valAxisLineShow: false };

const IMG = process.argv[4];
function chart(s, file, x, y, w, h, alt) { s.addImage({ path: IMG + "/" + file, x, y, w, h, altText: alt, objectName: alt }); }
function card(s, x, y, w, h, fill, name) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: fill }, objectName: name });
}

(async () => {
  const M = R.models, CL = R.cleaning;
  const dt = M["Decision Tree"], rf = M["Random Forest"], lr = M["Logistic Regression"];
  const base = (CL.approved / CL.rows * 100).toFixed(1);

  // ---------- 1. Title ----------
  pres.addSection({ title: "Intro" });
  let s = pres.addSlide({ masterName: "DARK", sectionTitle: "Intro" });
  s.addText("What really decides a loan 'yes'?", { placeholder: "title" });
  s.addText([{ text: "Loan Approval prediction with Siemens AI Studio (RapidMiner)", options: { breakLine: true } },
    { text: "Team RNG gods  ·  AI Datathon 2026  ·  Dept. of CSBS, BMSCE", options: { fontSize: 16 } }], { placeholder: "body" });
  s.addImage({ data: await icon(fa.FaBuildingColumns, "F6E9EB"), x: 0.8, y: 0.9, w: 0.8, h: 0.8, objectName: "Bank icon" });
  s.addNotes("Hi, we are team RNG gods. We picked Loan Approval. Our question: when a bank says yes or no to a loan, what actually decides it? We used Siemens AI Studio to clean a real Kaggle dataset of 4,269 loan applications, compared three models, and found one number does almost all the work.");

  // ---------- 2. Problem ----------
  pres.addSection({ title: "Problem and data" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem and data" });
  s.addText("The problem: approve or reject, and explain why", { placeholder: "title" });
  s.addText([
    { text: "Banks review thousands of loan applications by hand. That is slow, and the reasons behind a decision are rarely shared with the applicant.", options: { breakLine: true } },
    { text: " ", options: { breakLine: true, fontSize: 8 } },
    { text: "Our goal", options: { bold: true, color: C.accent1, breakLine: true } },
    { text: "Predict Approved / Rejected from 11 applicant facts", options: { bullet: true, breakLine: true } },
    { text: "Compare 3 models fairly (10-fold cross-validation)", options: { bullet: true, breakLine: true } },
    { text: "Explain which facts actually drive the decision", options: { bullet: true, breakLine: true } },
    { text: "Turn it into plain rules a loan officer can use", options: { bullet: true } },
  ], { x: 0.6, y: 1.6, w: 6.4, h: 4.8, fontSize: 17, color: C.text1, valign: "top", paraSpaceAfter: 8, margin: 0, isTextBox: true });
  const stats = [[CL.rows.toLocaleString("en-IN"), "loan applications"], ["11", "input facts per applicant"], [base + "%", "were approved"]];
  for (let i = 0; i < 3; i++) {
    const y = 1.6 + i * 1.65;
    card(s, 7.6, y, 5.1, 1.4, HEX.tint, "Stat card " + (i + 1));
    s.addText(stats[i][0], { x: 7.9, y, w: 2.3, h: 1.4, fontSize: 40, bold: true, color: C.accent1, fontFace: "Cambria", valign: "middle", margin: 0, isTextBox: true });
    s.addText(stats[i][1], { x: 10.2, y, w: 2.4, h: 1.4, fontSize: 16, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  }
  s.addNotes("Banks get thousands of applications. Manual review is slow and the reasons are not transparent. Our dataset has 4,269 applications with 11 facts each; 62% were approved. We want to predict the decision and, more importantly, explain it.");

  // ---------- 3. Dataset ----------
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Problem and data" });
  s.addText("The dataset: 4,269 Indian loan applications", { placeholder: "title" });
  const groups = [
    [fa.FaUser, "Applicant", "Dependents (0-5)\nEducation (Graduate / Not)\nSelf-employed (Yes / No)\nAnnual income (Rs)"],
    [fa.FaHandHoldingDollar, "Loan", "Loan amount (Rs)\nLoan term (2-20 years)"],
    [fa.FaGaugeHigh, "Credit", "CIBIL score (300-900)"],
    [fa.FaHouse, "Assets", "Residential, commercial,\nluxury and bank assets (Rs)"],
  ];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + (i % 2) * 3.55, y = 1.6 + Math.floor(i / 2) * 2.55;
    card(s, x, y, 3.3, 2.3, HEX.tint, groups[i][1] + " card");
    s.addImage({ data: await icon(groups[i][0], HEX.maroon), x: x + 0.3, y: y + 0.3, w: 0.45, h: 0.45, objectName: groups[i][1] + " icon" });
    s.addText(groups[i][1], { x: x + 0.9, y: y + 0.25, w: 2.2, h: 0.55, fontSize: 18, bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
    s.addText(groups[i][2], { x: x + 0.3, y: y + 0.95, w: 2.9, h: 1.25, fontSize: 14, color: C.text1, valign: "top", margin: 0, isTextBox: true });
  }
  s.addText("Target: loan_status", { x: 8.0, y: 1.6, w: 4.7, h: 0.45, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  const aw = 4.7 * CL.approved / CL.rows;
  s.addShape(pres.shapes.RECTANGLE, { x: 8.0, y: 2.2, w: aw - 0.03, h: 0.6, fill: { color: "0D9488" }, line: { color: "0D9488" }, objectName: "Approved share" });
  s.addShape(pres.shapes.RECTANGLE, { x: 8.0 + aw + 0.03, y: 2.2, w: 4.7 - aw - 0.03, h: 0.6, fill: { color: "B42F45" }, line: { color: "B42F45" }, objectName: "Rejected share" });
  for (const [x, w, n, lab, col] of [[8.0, 2.6, CL.approved, "Approved", C.accent2], [10.6, 2.1, CL.rejected, "Rejected", C.accent1]]) {
    s.addText([{ text: n.toLocaleString("en-IN"), options: { fontSize: 32, bold: true, fontFace: "Cambria", color: col, breakLine: true } },
      { text: lab + " (" + Math.round(n / CL.rows * 100) + "%)", options: { fontSize: 15, color: C.text1 } }],
      { x, y: 3.0, w, h: 1.2, margin: 0, valign: "top", align: x > 9 ? "right" : "left", isTextBox: true });
  }
  s.addText("Mildly imbalanced, so we used stratified folds: every fold keeps the same 62 / 38 mix.", { x: 8.0, y: 4.45, w: 4.7, h: 0.9, fontSize: 14, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  s.addText("Source: Kaggle 'Loan Approval Prediction Dataset' (architsharma01). Raw file submitted as RNGGods_Dataset_Raw.csv.",
    { x: 8.0, y: 5.75, w: 4.7, h: 0.6, fontSize: 11, color: HEX.muted, margin: 0, isTextBox: true });
  s.addNotes("Each row is one applicant. Four groups of facts: who they are, what loan they want, their CIBIL credit score, and what they own. The target is loan_status: 2,656 approved, 1,613 rejected, so a bit imbalanced but not badly.");

  // ---------- 4. Cleaning ----------
  pres.addSection({ title: "Method" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Method" });
  s.addText("Data cleaning: small problems that break models", { placeholder: "title" });
  const fixes = [
    [String(CL.headers_with_spaces), "column names", "started with a hidden space before the name. Renamed with a regex.", "Rename by Replacing"],
    [CL.text_values_with_spaces.toLocaleString("en-IN"), "text values", "had a hidden leading space, so \"Approved\" did not match. Trimmed.", "Trim"],
    [String(CL.negative_residential), "negative asset values", "Residential assets of -1 lakh are impossible. Set to 0.", "Generate Attributes"],
    ["0 / 0", "missing / duplicates", "Checked every column. Nothing to fill or remove.", "Statistics view"],
    ["3", "new features", "loan_to_income, total_assets, asset_coverage", "Generate Attributes"],
  ];
  for (let i = 0; i < 5; i++) {
    const x = 0.6 + i * 2.46;
    card(s, x, 1.6, 2.26, 3.9, i === 4 ? HEX.tealTint : HEX.tint, "Fix card " + (i + 1));
    s.addText(fixes[i][0], { x: x + 0.2, y: 1.8, w: 1.9, h: 0.9, fontSize: 36, bold: true, fontFace: "Cambria", color: i === 4 ? C.accent2 : C.accent1, margin: 0, valign: "middle", isTextBox: true });
    s.addText(fixes[i][1], { x: x + 0.2, y: 2.7, w: 1.9, h: 0.6, fontSize: 15, bold: true, color: C.text1, margin: 0, valign: "top", isTextBox: true });
    s.addText(fixes[i][2], { x: x + 0.2, y: 3.35, w: 1.9, h: 1.4, fontSize: 14, color: C.text1, margin: 0, valign: "top", isTextBox: true });
    s.addText(fixes[i][3], { x: x + 0.2, y: 4.75, w: 1.9, h: 0.55, fontSize: 12, italic: true, color: HEX.muted, margin: 0, valign: "bottom", isTextBox: true });
  }
  s.addText("Outliers kept on purpose: large asset values are real wealthy applicants, not errors.", { x: 0.6, y: 5.8, w: 12.1, h: 0.4, fontSize: 15, color: HEX.slate, margin: 0, isTextBox: true });
  s.addNotes("The data looked clean but wasn't. 12 of 13 column names had a hidden leading space, every text value had one too, and 28 rows had negative residential assets, which is impossible, so we set them to zero. No missing values or duplicates. We kept outliers because rich applicants are real. Then we engineered three features a loan officer would use: loan to income, total assets and asset coverage. The italic text under each card is the AI Studio operator we used.");

  // ---------- 5. AI Studio process ----------
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Method" });
  s.addText("Our AI Studio process, end to end", { placeholder: "title" });
  const steps = ["Read CSV", "Rename by\nReplacing", "Trim", "Generate\nAttributes", "Nominal to\nBinominal", "Set Role\n(label = status)"];
  for (let i = 0; i < steps.length; i++) {
    const x = 0.6 + i * 2.05;
    card(s, x, 1.7, 1.75, 1.1, HEX.tint, "Step " + (i + 1));
    s.addText(steps[i], { x, y: 1.7, w: 1.75, h: 1.1, fontSize: 14, bold: true, color: C.text1, align: "center", valign: "middle", margin: 0, isTextBox: true });
    if (i < steps.length - 1) s.addShape(pres.shapes.LINE, { x: x + 1.78, y: 2.25, w: 0.24, h: 0, line: { color: HEX.slate, width: 1.5, endArrowType: "triangle" }, objectName: "Arrow " + (i + 1) });
  }
  s.addShape(pres.shapes.LINE, { x: 11.4, y: 2.85, w: 0, h: 0.55, line: { color: HEX.slate, width: 1.5, endArrowType: "triangle" }, objectName: "Arrow down" });
  s.addText("Multiply: one clean copy per model", { x: 7.6, y: 3.45, w: 5.1, h: 0.45, fontSize: 14, bold: true, color: C.text1, align: "right", margin: 0, isTextBox: true });
  const branches = [["Cross Validation", "Decision Tree", HEX.teal], ["Cross Validation", "Random Forest (100 trees)", HEX.teal],
    ["Cross Validation", "Logistic Regression", HEX.teal], ["Weight by", "Information Gain", HEX.maroon]];
  for (let i = 0; i < 4; i++) {
    const x = 0.6 + i * 3.08;
    card(s, x, 4.1, 2.85, 1.35, i === 3 ? HEX.maroonTint : HEX.tealTint, "Branch " + (i + 1));
    s.addText([{ text: branches[i][0], options: { fontSize: 13, color: HEX.slate, breakLine: true } }, { text: branches[i][1], options: { fontSize: 16, bold: true, color: branches[i][2] } }],
      { x: x + 0.2, y: 4.1, w: 2.45, h: 1.35, valign: "middle", margin: 0, isTextBox: true });
  }
  s.addText([{ text: "10-fold stratified cross-validation: ", options: { bold: true } },
    { text: "every applicant is tested exactly once by a model that never saw them during training. Seed 42, so results are repeatable." }],
    { x: 0.6, y: 5.75, w: 12.1, h: 0.8, fontSize: 15, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  s.addNotes("This is our AI Studio process, file RNGGods_Process.rmp. Top row is cleaning. Then Multiply sends the same clean data to three Cross Validation operators, one per model, and to Weight by Information Gain to rank the columns. 10-fold stratified CV means each applicant is predicted by a model that never saw them. [Demo: switch to AI Studio, press Run, show the three performance vectors and the decision tree.]");

  // ---------- 6. Models compared ----------
  pres.addSection({ title: "Results" });
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Results" });
  s.addText("Tree models are near-perfect; a straight line is not", { placeholder: "title" });
  chart(s, "s6_models.png", 0.5, 1.55, 5.8, 4.4, "Accuracy by model");
  const f = (v) => v.toFixed(2) + "%";
  const hdr = (t) => ({ text: t, options: { bold: true, color: HEX.white, fill: { color: HEX.deep }, align: "center" } });
  const row = (n, m) => [{ text: n, options: { bold: true, align: "left" } }, f(m.accuracy), f(m.precision), f(m.recall), f(m.f1), f(m.auc),
    { text: String(m.cm.fp + m.cm.fn), options: { bold: true, color: HEX.maroon } }].map((c) => (typeof c === "string" ? { text: c, options: { align: "center" } } : c));
  s.addTable([[hdr("Model"), hdr("Acc."), hdr("Prec."), hdr("Recall"), hdr("F1"), hdr("AUC"), hdr("Wrong")], row("Decision Tree", dt), row("Random Forest", rf), row("Logistic Reg.", lr)], {
    x: 6.6, y: 1.65, w: 6.1, colW: [1.45, 0.8, 0.8, 0.8, 0.8, 0.8, 0.65], fontSize: 13, color: HEX.ink, fontFace: "Calibri",
    border: { type: "solid", pt: 0.75, color: HEX.grid }, rowH: 0.45, valign: "middle", objectName: "Metrics table" });
  s.addText([{ text: "Why the gap? ", options: { bold: true, color: C.accent1 } },
    { text: "Approval flips at a sharp cut-off (CIBIL 550). Trees learn cut-offs naturally; logistic regression can only draw one smooth line, so it gets " + (lr.cm.fp + lr.cm.fn) + " of 4,269 wrong." }],
    { x: 6.6, y: 3.95, w: 6.1, h: 1.4, fontSize: 15, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  s.addText([{ text: "Winner: Decision Tree. ", options: { bold: true, color: C.accent2 } }, { text: "As accurate as the forest, and a person can read it." }],
    { x: 6.6, y: 5.25, w: 6.1, h: 0.8, fontSize: 15, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  s.addNotes(`Decision Tree ${f(dt.accuracy)}, Random Forest ${f(rf.accuracy)}, Logistic Regression ${f(lr.accuracy)}. 'Wrong' is how many of the 4,269 applicants were misclassified across the 10 folds. Trees win because the bank's rule is a cut-off. We pick the Decision Tree because it ties with the forest and is explainable, which matters for a loan rejection. (If your AI Studio run shows slightly different decimals, read those out instead.)`);

  // ---------- 7. CIBIL cliff ----------
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Results" });
  s.addText("Insight 1: CIBIL 550 is a cliff, not a slope", { placeholder: "title" });
    chart(s, "s7_cibil.png", 0.5, 1.5, 8.2, 4.9, "Approval by CIBIL band");
  const cl = [[CL.lo_cibil_rate + "%", "approved below 550", "(" + CL.n_lo.toLocaleString("en-IN") + " applicants)", C.accent1],
              [CL.hi_cibil_rate + "%", "approved at 550 or above", "(" + CL.n_hi.toLocaleString("en-IN") + " applicants)", C.accent2]];
  for (let i = 0; i < 2; i++) {
    const y = 1.6 + i * 2.2;
    card(s, 9.0, y, 3.7, 1.95, HEX.tint, "Cliff stat " + (i + 1));
    s.addText(cl[i][0], { x: 9.3, y: y + 0.15, w: 3.2, h: 0.9, fontSize: 40, bold: true, fontFace: "Cambria", color: cl[i][3], margin: 0, valign: "middle", isTextBox: true });
    s.addText([{ text: cl[i][1], options: { breakLine: true, bold: true } }, { text: cl[i][2], options: { color: HEX.muted } }],
      { x: 9.3, y: y + 1.05, w: 3.2, h: 0.8, fontSize: 14, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  }
  s.addText("Within each side, a higher score barely changes the odds. 549 and 300 are treated the same.", { x: 9.0, y: 6.0, w: 3.7, h: 0.8, fontSize: 13, italic: true, color: HEX.slate, margin: 0, valign: "top", isTextBox: true });
  s.addNotes("Our biggest finding. Approval is not a smooth curve with credit score; it's a wall at 550. Below 550 only about 10% get approved; at 550 or above, 99.5%. And within each side the exact score barely matters. For an applicant at 530, raising the score by 20 points changes everything; for someone at 750, another 50 points changes nothing.");

  // ---------- 8. What matters / doesn't ----------
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Results" });
  s.addText("Insight 2: income, education and assets barely matter", { placeholder: "title" });
  const nice = { cibil_score: "CIBIL score", loan_term: "Loan term", loan_to_income: "Loan-to-income", asset_coverage: "Asset coverage",
    total_assets: "Total assets", loan_amount: "Loan amount", luxury_assets_value: "Luxury assets", commercial_assets_value: "Commercial assets",
    bank_asset_value: "Bank assets", residential_assets_value: "Residential assets", income_annum: "Annual income", no_of_dependents: "Dependents",
    education: "Education", self_employed: "Self-employed" };
  const imp = Object.entries(R.rf_importance).slice(0, 8).reverse();
  chart(s, "s8_importance.png", 0.5, 1.5, 7.2, 5.0, "Feature importance");
  const nc = R.no_cibil["Decision Tree"];
  card(s, 8.1, 1.6, 4.6, 1.75, HEX.maroonTint, "No CIBIL experiment");
  s.addText([{ text: "Experiment: remove CIBIL", options: { bold: true, breakLine: true, fontSize: 16 } },
    { text: `Accuracy falls from ${f(dt.accuracy)} to ${nc.toFixed(1)}%. Approving everyone blindly scores ${base}%.`, options: { fontSize: 15 } }],
    { x: 8.4, y: 1.8, w: 4.0, h: 1.45, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  card(s, 8.1, 3.6, 4.6, 1.6, HEX.tint, "Zero-gain columns");
  s.addText([{ text: "Information gain = 0.00 for:", options: { bold: true, breakLine: true, fontSize: 16 } },
    { text: "income, loan amount, education, dependents, residential assets", options: { fontSize: 15 } }],
    { x: 8.4, y: 3.8, w: 4.0, h: 1.3, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  s.addNotes(`CIBIL alone carries about ${Math.round(R.rf_importance.cibil_score * 100)}% of the forest's decisions. We tested this: we removed CIBIL and retrained. Accuracy collapsed to about ${f(nc)}, which is worse than just approving everyone (${base}%). So without a credit score, the other ten facts are almost useless. AI Studio's Weight by Information Gain agrees: income, loan amount, education and dependents carry zero information on their own.`);

  // ---------- 9. Second chance + rules ----------
  s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "Results" });
  s.addText("Insight 3: low score? Only a short loan gets through", { placeholder: "title" });
    chart(s, "s9_term.png", 0.5, 1.5, 6.6, 4.9, "Low CIBIL approval by term");
  card(s, 7.5, 1.6, 5.2, 4.1, HEX.tint, "Rules card");
  s.addText("The whole model in 3 rules", { x: 7.8, y: 1.75, w: 4.7, h: 0.5, fontSize: 18, bold: true, color: C.text2, margin: 0, isTextBox: true });
  s.addText([
    { text: "CIBIL 550+ and assets cover the loan: Approve", options: { bullet: { type: "number" }, breakLine: true } },
    { text: "CIBIL 550+ but assets below the loan: Reject", options: { bullet: { type: "number" }, breakLine: true } },
    { text: "CIBIL under 550: Approve only if term is 4 years or less and loan is over 3x income; else Reject", options: { bullet: { type: "number" } } },
  ], { x: 7.8, y: 2.35, w: 4.7, h: 2.4, fontSize: 15, color: C.text1, margin: 0, paraSpaceAfter: 10, valign: "top", isTextBox: true });
  s.addText([{ text: R.depth3_cv_acc.toFixed(1) + "% ", options: { bold: true, fontSize: 28, fontFace: "Cambria", color: C.accent2 } },
    { text: "accuracy with just these 3 rules (depth-3 tree, cross-validated)", options: { fontSize: 14 } }],
    { x: 7.8, y: 4.45, w: 4.7, h: 1.1, color: C.text1, margin: 0, valign: "top", isTextBox: true });
  s.addNotes(`Below 550 there's exactly one way in: a 2 or 4 year loan. Every low-score applicant asking for 6 years or more was rejected. A depth-3 decision tree turns everything into three plain rules and still scores ${R.depth3_cv_acc.toFixed(1)}%. A loan officer could apply these by hand. Honest note: rule 3 says a bigger loan relative to income helps low-score applicants, which no real bank would do. That tells us this public dataset was likely generated from rules, and we'd want real bank data before deploying.`);

  // ---------- 10. Closing ----------
  pres.addSection({ title: "Close" });
  s = pres.addSlide({ masterName: "DARK", sectionTitle: "Close" });
  s.addText("Takeaways", { x: 0.8, y: 0.6, w: 11.7, h: 0.9, fontSize: 36, bold: true, color: C.background1, fontFace: "Cambria", margin: 0, isTextBox: true });
  const tk = [[fa.FaGaugeHigh, "Credit score is the gate", "The single rule CIBIL 550+ = Approve is right 95.4% of the time. Fix your CIBIL before applying."],
    [fa.FaSitemap, "Simple model wins", "A readable Decision Tree matches Random Forest (99.98%) and can explain every rejection."],
    [fa.FaListCheck, "3 rules, 99.9%", "The full model fits on an index card, so every rejection comes with a clear, fixable reason."]];
  for (let i = 0; i < 3; i++) {
    const x = 0.8 + i * 4.0;
    s.addShape(pres.shapes.OVAL, { x, y: 1.9, w: 0.9, h: 0.9, fill: { color: HEX.maroon }, line: { color: HEX.maroon }, objectName: "Icon circle " + (i + 1) });
    s.addImage({ data: await icon(tk[i][0], HEX.white), x: x + 0.22, y: 2.12, w: 0.46, h: 0.46, objectName: "Takeaway icon " + (i + 1) });
    s.addText(tk[i][1], { x, y: 3.0, w: 3.6, h: 0.6, fontSize: 20, bold: true, color: C.background1, margin: 0, isTextBox: true });
    s.addText(tk[i][2], { x, y: 3.65, w: 3.6, h: 1.6, fontSize: 15, color: C.background2, margin: 0, valign: "top", isTextBox: true });
  }
  s.addText([{ text: "Limits and next steps: ", options: { bold: true } },
    { text: "one public dataset that looks rule-generated; next we'd test on real bank data, add fairness checks, and plug the model into our LoanMitra chatbot." }],
    { x: 0.8, y: 5.5, w: 11.7, h: 0.8, fontSize: 14, color: C.background2, margin: 0, valign: "top", isTextBox: true });
  s.addText("Thank you  ·  Team RNG gods", { x: 0.8, y: 6.45, w: 11.7, h: 0.5, fontSize: 18, bold: true, color: C.background1, margin: 0, isTextBox: true });
  s.addNotes("Three takeaways. One: CIBIL 550 is the gate. Two: the simplest explainable model wins. Three: the whole model fits in three rules, so every rejected applicant can be told exactly what to fix. We're honest about the limits: one public dataset that looks rule-generated. Next we'd validate on real data and plug it into LoanMitra, the loan chatbot we built at TCS Tech Day. Thank you.");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
