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
for (const checker of readdirSync(TESTS).filter((name) => name.endsWith(".py")).sort()) {
  const start = Date.now();
  const payload = run(reference, checker);
  const bad = payload.results.filter((item) => !item.passed);
  if (payload.status !== "ok" || bad.length === 0 && payload.results.length === 0) {
    failures += 1; console.log(`FAIL ${checker}: ${payload.error ?? "no checks"}`);
  } else if (bad.length) {
    failures += 1; console.log(`FAIL ${checker}: ${bad.map((item) => item.name).join(", ")}`);
  } else console.log(`pass ${checker} (${((Date.now() - start) / 1000).toFixed(1)}s)`);
}
const mistakes = [
  ["11_train_svm_early_warning.py", "only hour-6", '"features": list(HOUR6_FEATURES)', '"features": list(HOUR6_FEATURES) + ["los_days"]'],
  ["11_train_svm_early_warning.py", "no scaler fit", 'train, test = patient_time_split(df)', 'build_svm_pipeline().named_steps["prep"].fit(hour6_frame(df)[0])\n    train, test = patient_time_split(df)'],
];
for (const [checker, expected, from, to] of mistakes) {
  const payload = run(reference.replace(from, to), checker);
  if (!payload.results.some((item) => !item.passed && item.name.includes(expected))) {
    failures += 1; console.log(`FAIL planted mistake was not caught: ${expected}`);
  } else console.log(`pass planted mistake caught: ${expected}`);
}
grade.destroy();
if (failures) process.exit(1);
console.log("SVM answer key clears all checkers; planted errors are caught.");
