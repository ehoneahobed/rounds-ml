/**
 * Run the scikit-learn answer key through every checker, in the same Pyodide
 * build the browser uses. Also confirms that known-wrong solutions fail.
 *
 *   npm run test:scikit-learn
 *
 * The first run downloads about 35 MB of wheels from jsDelivr and caches them
 * under node_modules/pyodide.
 */

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPyodide } from "pyodide";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TESTS = join(ROOT, "public/grader/scikit-learn/tests");
const PACKAGES = ["numpy", "pandas", "scikit-learn"];

const reference = readFileSync(join(ROOT, "curriculum/scikit_learn/reference_solution.py"), "utf8");
const pyodide = await loadPyodide();
await pyodide.loadPackage(PACKAGES, { messageCallback: () => {} });
await pyodide.runPythonAsync(readFileSync(join(ROOT, "public/grader/harness.py"), "utf8"));
pyodide.FS.mkdirTree("/data");
for (const name of ["admissions.csv", "admissions_b.csv"]) {
  pyodide.FS.writeFile(`/data/${name}`, readFileSync(join(ROOT, "public/data", name), "utf8"));
}
await pyodide.runPythonAsync('import os\nos.environ["ROUNDS_DATA"] = "/data"');
const grade = pyodide.globals.get("grade");

function run(student, checker) {
  return JSON.parse(String(grade(student, readFileSync(join(TESTS, checker), "utf8"))));
}

let failures = 0;
const checkers = readdirSync(TESTS).filter((name) => name.endsWith(".py")).sort();

for (const checker of checkers) {
  const started = Date.now();
  const payload = run(reference, checker);
  const failed = payload.results.filter((item) => !item.passed);
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  if (payload.status !== "ok" || failed.length > 0 || payload.results.length === 0) {
    failures += 1;
    console.log(`FAIL ${checker} (${seconds}s)`);
    if (payload.error) console.log(payload.error);
    for (const item of failed) console.log(`  - ${item.name}: ${item.detail}`);
  } else {
    console.log(`pass ${checker}: ${payload.results.length} checks (${seconds}s)`);
  }
}

/** Plausible mistakes. Each one must fail its checker, and the named check must be among the failures. */
const MISTAKES = [
  {
    checker: "00_load.py",
    expect: "'not_drawn' became NaN",
    patch: [`pd.read_csv(path, na_values=["not_drawn"], parse_dates=["admission_time"])`, `pd.read_csv(path, parse_dates=["admission_time"])`],
  },
  {
    checker: "01_split.py",
    expect: "stratified",
    patch: [`random_state=seed, stratify=y)`, `random_state=seed)`],
  },
  {
    checker: "01_split.py",
    expect: "original index",
    patch: [`return ordered.iloc[:n_train], ordered.iloc[n_train:]`, `ordered = ordered.reset_index(drop=True)\n    return ordered.iloc[:n_train], ordered.iloc[n_train:]`],
  },
  {
    checker: "01_split.py",
    expect: "latest 150",
    patch: [`ordered = df.sort_values(["admission_time", "patient_id"], kind="stable")`, `ordered = df`],
  },
  {
    checker: "02_preprocessor.py",
    expect: "never seen",
    patch: [`OneHotEncoder(handle_unknown="ignore")`, `OneHotEncoder()`],
  },
  {
    checker: "03_pipeline.py",
    expect: "training rows only",
    patch: [
      `    train, test = temporal_split(df, test_fraction)\n    X_train, y_train = feature_frame(train)\n    X_test, y_test = feature_frame(test)\n    return build_pipeline(model).fit(X_train, y_train), X_test, y_test`,
      `    train, test = temporal_split(df, test_fraction)\n    X_train, y_train = feature_frame(train)\n    X_test, y_test = feature_frame(test)\n    pipe = build_pipeline(model)\n    X_all, _ = feature_frame(df)\n    pipe.named_steps["prep"].fit(X_all)\n    pipe.named_steps["model"].fit(pipe.named_steps["prep"].transform(X_train), y_train)\n    return pipe, X_test, y_test`,
    ],
  },
  {
    checker: "03_pipeline.py",
    expect: "still unfitted",
    patch: [`("model", clone(model))`, `("model", model)`],
  },
  {
    checker: "04_compare.py",
    expect: "pipeline cross-validated",
    patch: [
      `        scores = cross_val_score(build_pipeline(model), X, y, cv=cv, scoring="roc_auc")`,
      `        Xt = build_preprocessor().fit_transform(X)\n        scores = cross_val_score(model, Xt, y, cv=cv, scoring="roc_auc")`,
    ],
  },
  {
    checker: "05_tune.py",
    expect: "model__",
    patch: [`"model__max_depth": [2, 3, 4, 5, 6],`, `"max_depth": [2, 3, 4, 5, 6],`],
  },
  {
    checker: "06_threshold.py",
    expect: "not the in-sample",
    patch: [
      `    return cross_val_predict(pipe, X, y, cv=cv, method="predict_proba")[:, 1]`,
      `    return pipe.fit(X, y).predict_proba(X)[:, 1]`,
    ],
  },
  {
    checker: "06_threshold.py",
    expect: "equal to the threshold",
    patch: [`alarm = (proba >= threshold).astype(int)`, `alarm = (proba > threshold).astype(int)`],
  },
  {
    checker: "07_ship.py",
    expect: "hour-6 columns only",
    patch: [`return {"model": pipe, "threshold": threshold, "features": list(FEATURES)}`, `return {"model": pipe, "threshold": threshold, "features": list(FEATURES) + ["los_days"]}`],
  },
];

for (const mistake of MISTAKES) {
  const [from, to] = mistake.patch;
  if (!reference.includes(from)) {
    failures += 1;
    console.log(`FAIL mistake for ${mistake.checker}: patch text not found in the reference`);
    continue;
  }
  const payload = run(reference.replace(from, to), mistake.checker);
  const failedNames = payload.results.filter((item) => !item.passed).map((item) => item.name);
  const caught = failedNames.some((name) => name.includes(mistake.expect));
  if (!caught) {
    failures += 1;
    console.log(`FAIL mistake not caught by ${mistake.checker} (wanted "${mistake.expect}"): status ${payload.status}, failed ${JSON.stringify(failedNames)}`);
    if (payload.error) console.log(payload.error.split("\n").slice(-4).join("\n"));
  } else {
    console.log(`pass mistake caught by ${mistake.checker}: "${mistake.expect}"`);
  }
}

grade.destroy();
if (failures > 0) {
  console.log(`\n${failures} problem(s).`);
  process.exit(1);
}
console.log("\nAnswer key clears every checker; every planted mistake is caught.");
