# Rounds

Rounds is a practical machine-learning project, shaped like a software-engineering studio: concept pages, a knowledge check, then tasks that a checker grades. This module is **decision trees**, taught as the thing a healthcare machine-learning engineer actually builds first: a shallow, readable model on tabular clinical data, with the leakage and the metric choices written down.

The worked example is an early-warning tree. At hour 6 of an admission, predict whether the patient deteriorates later in the stay from vitals and labs that have already resulted. The admissions are synthetic.

Study time for the module is about **18 hours**: the concept pages, a one-hour knowledge check, and the tasks. The tree itself is the long piece.

## How to study it

1. Read the concept pages from the project home, in order. The lab at `/lab` draws that same eight-patient tree: one node, then the lactate question, then the age question, then a patient you slide down the branches. Mark each page read when you could explain it to someone else.
2. Take the knowledge check. Sixteen questions, pass at 13. You can retake it. The module keeps your best score, in this browser only.
3. Do the tasks from 0 to 10. Each one has a contract, a starter, and an auto review. The sample input in the brief is public. The checker also runs cases you do not see.
4. Write the ward note: which columns you refused, where the threshold came from, and one way the tree fails on a real ward.

Progress and drafts live in `localStorage` on this origin. Clearing site data resets the module. Nothing is uploaded.

Try the tasks before you open `curriculum/reference_solution.py`. That file is the answer key the checkers were written against. Reading it first turns the module into a transcription exercise.

## Run it locally

You need Node.js 20 or newer and Python 3.11 or newer (the curriculum tests use the standard library only).

```bash
npm install
npm run dev
```

The dev server listens on [http://127.0.0.1:3457](http://127.0.0.1:3457).

```bash
npm run lint          # ESLint
npx tsc --noEmit      # TypeScript
npm run test:curriculum
npm run build
npm start             # production server, same port
```

The first time you press **Run checks**, the browser downloads Pyodide (about 10 MB) from jsDelivr and caches it. Later runs reuse that cache. Checks do not need a Python process on the server.

## What the checker actually does

Each task page owns a Web Worker (`public/pyodide-worker.js`) running Pyodide 0.29. Your editor text is executed in that worker, then `public/grader/harness.py` runs the matching file in `public/grader/tests/`. The worker returns JSON: a status, any traceback, captured stdout, and one line per check.

A task passes only when every check passes. A later failing run removes the pass. A timeout does not: the worker is killed and restarted, and the previous pass stays until a completed run says otherwise.

Task 10 prepends the drafts you saved for earlier tasks, so `train_early_warning` can call the tree, the split, and the metrics you wrote. The checker does not trust a number you print. It walks `model.root`, refits the official split itself, and scores cohort A (seed 7, shown) and cohort B (seed 11, not shown) against a sensitivity of at least 0.75 and a specificity of at least 0.50. Hard-coding rows will not pass.

There is no scikit-learn in the grader. Importing it fails the check on purpose.

## The contract, short version

These are the rules the pages, the starters, and the checkers share. The concept pages derive them; this is the index.

**Impurity.** Gini is \(1 - \sum p_k^2\). Entropy is in bits, and \(0 \log 0 = 0\). An empty node is 0.

**Gain.** Parent impurity minus the size-weighted impurity of the two children. An empty parent or an empty child is gain 0. The criterion is `gini` or `entropy`.

**Numeric splits.** Sort the column. A cut exists only between adjacent values that differ, and the threshold is their midpoint. `value <= threshold` goes left. If two cuts tie within `1e-12`, the lower feature index wins, then the lower threshold. No positive gain returns `(nan, 0.0)`.

**The tree.** Root depth is 0. Stop when depth is at least `max_depth`, when either child would have fewer than `min_samples_leaf` rows, or when the gain is not strictly positive and at least `min_impurity_decrease`. A tied majority predicts the smaller label. `classes_` is sorted. XOR never splits, because every cut has gain 0.

**Paths.** Depth-first, left then right: `if lactate <= 1.80 AND age > 64.50 then 1 (p=1.00, n=2)`. Thresholds and probabilities print with two decimals.

**Regression.** Variance divides by \(n\), not \(n-1\). The same midpoint and tie rules apply.

**Leakage at hour 6.** A column is illegal, in this order, when it is the label, an identifier, a measurement from after hour 6, a name that leaks the outcome (`discharge`, `death`, `mortal`, `expired`, `icu_transfer`, `future_`, `day2`, `outcome`, `los_`), or when its hour is unknown. Hour 6 itself is legal. The first reason wins.

**Patient split.** Date a patient by their earliest timestamp. Sort by time, then by id. Keep every row of a patient together, in the original order. The test fraction is in `(0, 1)`, and there must be at least two patients.

**Clinical metrics.** A probability at or above the threshold is a positive call. Sensitivity, specificity, PPV, NPV, F1, and Brier score. A rate whose denominator is 0 is 0. `threshold_for_sensitivity` returns the highest threshold that still meets the target sensitivity, or 0 if none does.

**Early warning.** Fit only `age`, `sex`, `hr`, `sbp`, `rr`, `temp`, `spo2`, `lactate`, `creatinine`, `wbc`, `diabetes`, and `heart_failure`. The depth cap is 4. The leaf size is at least 10. The threshold is chosen on the training probabilities for class 1, at a sensitivity target of 0.80. Patients are split in time, with a test fraction of 0.25, and the tree is fit on the training side only.

## Module 0x02 · scikit-learn

The second module teaches the library workflow before the from-scratch modules, following the roadmap: data loading, train-test data, data preparation, evaluation, model selection, tuning, and prediction. It has eight concept pages, a 14-question check (pass at 10), eight tasks (62 points), and a ward note. Routes live under `/scikit-learn`.

Unlike the from-scratch modules, its checker runs **real scikit-learn** (so do tasks 6 to 11 of the SVM module below). When a task page opens, the worker loads `numpy`, `pandas`, and `scikit-learn` from the Pyodide CDN (scikit-learn 1.7, pandas 2.3), about 45 MB on the first visit and cached after that. A module asks for packages through `pyodidePackages` in `lib/modules.ts`.

The data is the hour-6 cohort as a hospital export: `public/data/admissions.csv` (shown) and `admissions_b.csv` (held out). It has 600 rows each, lactate written as `not_drawn` when it was never ordered, blank cells, text categories (`sex`, `arrival_mode`), and the end-of-stay columns still attached. The first 500 rows are cohorts A and B. `curriculum/scikit_learn/export.py` generates both files:

```bash
python3 -m curriculum.scikit_learn.export
```

The answer key is `curriculum/scikit_learn/reference_solution.py`. Its tests run in the same Pyodide build the browser uses, so they need Node rather than a local scikit-learn:

```bash
npm run test:scikit-learn
```

That runs the answer key through every checker in `public/grader/scikit-learn/tests/` and confirms that planted mistakes fail. The mistakes include preprocessing outside cross-validation, a scaler fit on all rows, an unstratified split, a threshold chosen in-sample, and a leaky feature. The project bar is sensitivity ≥ 0.70 and specificity ≥ 0.60 on the latest 150 admissions of both exports. Logistic regression, trees, forests, and gradient boosting all clear it.

## Module 0x07 · Support vector machines

The SVM module teaches the model that draws the widest possible street between two groups, starting from a picture with no maths and ending with an hour-6 early-warning score compared against logistic regression. It assumes the earlier modules (the linear score, gradient descent, thresholds and clinical metrics, leakage and time splits, and the scikit-learn workflow) and says so at the top of each page. Routes live under `/support-vector-machines`; the content is in `lib/content/support-vector-machines/`.

- **Ten concept pages**: drawing a line, the margin and support vectors, the score w·x + b, soft margin with hinge loss and C, subgradient descent, scaling without leakage, kernels and gamma, calibration and thresholds, the engineer's checklist (Pipeline, GridSearchCV, `class_weight`, LinearSVC versus SVC, cost, multiclass, SVR), and when to pick an SVM over logistic regression or a forest. Each page ends with a worked Pause and points to the tasks that practise it.
- **The margin lab** at `/support-vector-machines/lab`: drag ten teaching points and watch the line, the street and the support vectors move; slide C, then switch to an RBF boundary and slide gamma. Concept pages 02, 04 and 07 open it.
- **A 16-question knowledge check**, pass at 13, with at least one question per page and several hand calculations.
- **Twelve tasks, 0 to 11, worth 126 points.** Tasks 0 to 5 (64 points) are plain Python by hand: the decision score, functional and geometric margins, hinge loss and the soft-margin objective, a training-only standardizer, a seeded one-row-at-a-time training loop, and linear, polynomial and RBF kernels. Tasks 6 to 11 (62 points) **load real scikit-learn** in the browser, like module 0x02, and use the same `admissions.csv` / `admissions_b.csv` exports: a scaled SVC pipeline on the hour-6 columns, tuning C and gamma, balanced class weights, calibrated probabilities and a sensitivity threshold, a patient-level time split, and the project.
- **The project (task 11)** holds out the latest quarter of patients, fits and thresholds on the earlier ones, and reports sensitivity, specificity and AUC once for both the SVM and a logistic-regression baseline. The checker reruns it on the hidden export B, rescores the returned model itself, requires sensitivity ≥ 0.65 and specificity ≥ 0.35 on the held-out patients of both exports, catches any preprocessing fitted on future patients, and flips the held-out labels to prove the threshold was chosen without them.
- **A ward note** at the end: refused columns, where the threshold and probabilities came from, and one way the model fails on a real ward.

The answer keys are `curriculum/support_vector_machines/reference_solution.py` (tasks 0 to 5) and `practice_solution.py` (tasks 6 to 11). Test them with:

```bash
pnpm test:curriculum   # tasks 0 to 5: the answer key through every core checker, with the standard library
pnpm test:svm          # tasks 6 to 11: the answer key and planted mistakes through the checkers in Pyodide (needs Node)
```

`test:svm` loads Pyodide with numpy, pandas and scikit-learn, runs the answer key through every practice checker, then patches in plausible mistakes (a leaked `los_days` column, an unseeded fold split, no class weights, a `>` instead of `>=` threshold, a row-based split, preprocessing fit on all rows, a threshold chosen on test labels) and confirms each one fails.

## Repository map

| Path | What it is |
| --- | --- |
| `app/` | Next.js routes: the project, concept pages, the quiz, each task, the ward note |
| `components/` | The shell, the article renderer, the editor, the quiz, the task workspace |
| `lib/content/` | The concept prose, the quiz, the task briefs, and the starters |
| `lib/progress.ts` | Browser-local progress |
| `lib/python-checker.ts` | The worker client and its timeout |
| `public/grader/` | The harness and the checkers the browser loads |
| `public/data/` | Synthetic cohort A and cohort B |
| `curriculum/reference_solution.py` | The answer key. Do this last |
| `curriculum/cohort.py` | The generator for the two cohorts |
| `curriculum/figures.py` | The numbers drawn on the concept pages |
| `curriculum/test_solution.py` | Runs the answer key through every checker |
| `curriculum/scikit_learn/` | The scikit-learn module's export generator and answer key |
| `scripts/check-scikit-learn.mjs` | Runs that answer key through its checkers in Pyodide |
| `data/figures.json` | Frozen output of `python3 -m curriculum.figures` |

## Adding the next module

This repository is one module on purpose. A later module (forests, then boosting) should follow the same shape rather than grow a platform:

1. Add concept pages and a quiz under `lib/content/`.
2. Add starters, task briefs, and a checker file per task.
3. Extend `curriculum/reference_solution.py` and `curriculum/test_solution.py` so the new checkers pass against the answer key before any UI work.
4. Point a new route group at that content. Keep grading in the browser. Do not add a server that executes student code.

Forests and boosting are the natural next two modules. A single tree is the right first one: you can read every split, and the failure modes (a site column, a discharge disposition, a threshold chosen on the test set) are the same failure modes the later models hide.

## Data

Both cohorts are generated by `curriculum/cohort.py` and checked in. Seed 7 is cohort A. Seed 11 is cohort B. Do not regenerate them casually: other seeds can fall under the early-warning bar, and the concept-page figures are locked to the teaching tree in `curriculum/figures.py`.

The prevalence is enriched, about two in five admissions, so a shallow tree has a cut you can see. A real ward is rarer. The metrics page shows what that does to positive predictive value.

Regenerating, if you have changed the generator and you mean to:

```bash
python3 -m curriculum.cohort
python3 -m curriculum.figures
python3 -m unittest curriculum.test_solution
```

## Privacy

Use synthetic rows, or a dataset you already have a right to use. A real chart extract needs an IRB or the equivalent approval, a data-use agreement, and a machine that is allowed to hold it. This app has no account, no database, and no place to upload a file. Student code runs in the browser, not on the server.
