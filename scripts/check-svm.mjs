/** Run the SVM practice answer key and planted mistakes through browser Pyodide. */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPyodide } from "pyodide";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TESTS = join(ROOT, "public/grader/support-vector-machines/tests");
const reference = readFileSync(join(ROOT, "curriculum/support_vector_machines/practice_solution.py"), "utf8");
const pyodide = await loadPyodide();
await pyodide.loadPackage(["numpy", "pandas", "scikit-learn"], { messageCallback: () => {} });
await pyodide.runPythonAsync(readFileSync(join(ROOT, "public/grader/harness.py"), "utf8"));
pyodide.FS.mkdirTree("/data");
for (const name of ["admissions.csv", "admissions_b.csv"]) pyodide.FS.writeFile(`/data/${name}`, readFileSync(join(ROOT, "public/data", name), "utf8"));
await pyodide.runPythonAsync('import os\nos.environ["ROUNDS_DATA"] = "/data"');
const grade = pyodide.globals.get("grade");
const run = (student, checker) => JSON.parse(String(grade(student, readFileSync(join(TESTS, checker), "utf8"))));
let failures = 0;
const checkers = readdirSync(TESTS).filter((name) => /^(0[6-9]|1[0-1])_.*\.py$/.test(name)).sort();
for (const checker of checkers) {
  const start = Date.now();
  const payload = run(reference, checker);
  const bad = payload.results.filter((item) => !item.passed);
  if (payload.status !== "ok" || bad.length === 0 && payload.results.length === 0) {
    failures += 1; console.log(`FAIL ${checker}: ${payload.error ?? "no checks"}`);
  } else if (bad.length) {
    failures += 1; console.log(`FAIL ${checker}: ${bad.map((item) => item.name).join(", ")}`);
  } else console.log(`pass ${checker} (${((Date.now() - start) / 1000).toFixed(1)}s)`);
}
/** Each practice task has a plausible mistake which its own checker must reject. */
const mistakes = [
  ["06_build_svm_pipeline.py", "uses only legal columns", 'HOUR6_FEATURES = NUMERIC + CATEGORICAL', 'HOUR6_FEATURES = NUMERIC + CATEGORICAL + ["los_days"]'],
  ["07_tune_svm.py", "seeded four-fold stratification", 'cv = StratifiedKFold(n_splits=4, shuffle=True, random_state=0)', 'cv = StratifiedKFold(n_splits=4, shuffle=True, random_state=None)'],
  ["08_handle_imbalance.py", "class_weight balanced", 'def fit_balanced_svm(X, y):\n    return build_svm_pipeline(class_weight="balanced").fit(X, y)', 'def fit_balanced_svm(X, y):\n    return build_svm_pipeline(class_weight=None).fit(X, y)'],
  ["09_calibrated_probabilities.py", "highest observed sensitivity cut", 'if ((probability[y_true == 1] >= threshold).sum() / positives) >= target:', 'if ((probability[y_true == 1] >= threshold).sum() / positives) > target:'],
  ["10_patient_time_split.py", "each patient stays entirely on one side", 'return df.loc[~df["patient_id"].isin(test_ids)].copy(), df.loc[df["patient_id"].isin(test_ids)].copy()', 'return df.iloc[:-n_test].copy(), df.iloc[-n_test:].copy()'],
  ["11_train_svm_early_warning.py", "canonical hour-6", '"features": list(HOUR6_FEATURES)', '"features": list(HOUR6_FEATURES) + ["los_days"]'],
  ["11_train_svm_early_warning.py", "no preprocessing fit", 'train, test = patient_time_split(df)', 'build_svm_pipeline().named_steps["prep"].fit(hour6_frame(df)[0])\n    train, test = patient_time_split(df)'],
  ["11_train_svm_early_warning.py", "threshold is chosen without held-out labels", 'test_probability = model.predict_proba(X_test)[:, 1]', 'test_probability = model.predict_proba(X_test)[:, 1]\n    threshold = threshold_for_sensitivity(y_test, test_probability, 0.80)'],
];
for (const [checker, expected, from, to] of mistakes) {
  if (!reference.includes(from)) {
    failures += 1; console.log(`FAIL planted mistake patch not found: ${checker} (${expected})`);
    continue;
  }
  const payload = run(reference.replace(from, to), checker);
  if (!payload.results.some((item) => !item.passed && item.name.includes(expected))) {
    failures += 1; console.log(`FAIL planted mistake was not caught: ${expected}`);
  } else console.log(`pass planted mistake caught: ${expected}`);
}
// A submission can truthfully return the legal feature list while the model
// itself was fitted on a future column. Ensure task 11 reports that specific
// problem rather than failing later with a generic predict_proba exception.
const futureColumnModel = reference
  .replace(
    "HOUR6_FEATURES = NUMERIC + CATEGORICAL",
    'HOUR6_FEATURES = NUMERIC + CATEGORICAL + ["los_days"]',
  )
  .replace('"features": list(HOUR6_FEATURES)', '"features": NUMERIC + CATEGORICAL');
const futureColumnPayload = run(futureColumnModel, "11_train_svm_early_warning.py");
if (!futureColumnPayload.results.some((item) => !item.passed && item.name.includes("model itself uses only hour-6 columns"))) {
  failures += 1; console.log("FAIL planted mistake was not caught: model future column");
} else console.log("pass planted mistake caught: model future column");
grade.destroy();
if (failures) process.exit(1);
console.log("SVM answer key clears all checkers; planted errors are caught.");
