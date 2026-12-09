import type { Task } from "@/lib/content/types";
import { practiceStarters } from "@/lib/content/support-vector-machines/starters-practice";

/** Practice SVM tasks, numbers 6 to 11. See the plan at the top of tasks.ts. */
export const practiceTasks: Task[] = [
  { slug: "build-svm-pipeline", file: "6-build_svm_pipeline.py", number: 6, level: 2, title: "Build a scaled SVM pipeline", points: 10, minutes: 45, summary: "Use only information available at hour 6, then scale it inside an SVC pipeline.", testFile: "06_build_svm_pipeline.py", needsCohorts: true, timeoutMs: 60000, starter: practiceStarters["build-svm-pipeline"], blocks: [
    { type: "p", text: "Read concept pages 06 and 09 first. From here on the tasks run real scikit-learn on the hospital export `admissions.csv` (one row per admission; `not_drawn` and blank cells are missing values). scikit-learn runs inside your browser: the first time, it downloads numpy, pandas and scikit-learn (about 45 MB) and keeps them for next time, so the first run can take a minute." },
    { type: "p", text: "SVMs compare distances, so a one-year change in age must not outweigh a one-unit change in lactate just because age is a bigger number. Put the scaling inside a `Pipeline`, so that `fit` learns the medians, categories and means from training rows only." },
    { type: "h2", text: "What to write" },
    { type: "ul", items: [
      "`hour6_frame(df)` returns `(X, y)`: `X` is a copy of only the 13 columns in `HOUR6_FEATURES` (already listed in the starter), and `y` is the `deteriorated` column as whole numbers (`.astype(int)`).",
      "`build_svm_pipeline(C=1.0, gamma='scale', class_weight=None)` returns an unfitted `Pipeline` with exactly two steps, named `prep` and then `svm`.",
      "`prep` is a `ColumnTransformer`. The `NUMERIC` columns go through `SimpleImputer(strategy=\"median\")` then `StandardScaler()`. The `CATEGORICAL` columns (`sex`, `arrival_mode`) go through `SimpleImputer(strategy=\"most_frequent\")` then `OneHotEncoder(handle_unknown=\"ignore\")`, so a category never seen in training does not crash the model.",
      "`svm` is `SVC(kernel=\"rbf\", C=C, gamma=gamma, class_weight=class_weight, random_state=0)`. RBF is the default kernel.",
    ] },
    { type: "callout", tone: "warn", title: "Leakage is still leakage after scaling", text: "The export also has columns recorded after hour 6: `lactate_h30`, `los_days`, the discharge disposition, ICU transfer and death, plus identifiers such as `patient_id` and `admission_time`. None of them may be a feature. A great-looking score that uses them is not an early-warning model." },
    { type: "callout", tone: "note", title: "Points · 10 | Time · 45 min", text: "The checker fits your pipeline on the first 450 rows, predicts the other 150 (with their missing values and text categories), and checks that the fitted scaler learned its means from the 450 training rows only." },
  ] },
  { slug: "tune-svm", file: "7-tune_svm.py", number: 7, level: 2, title: "Tune C and gamma", points: 10, minutes: 45, summary: "Use stratified cross-validation and ROC AUC to choose C and gamma without touching the test patients.", testFile: "07_tune_svm.py", needsCohorts: true, timeoutMs: 90000, starter: practiceStarters["tune-svm"], blocks: [
    { type: "p", text: "Read concept page 09, section 2. `C` sets the price of each margin violation (page 04). `gamma` sets how far each support vector reaches in an RBF boundary (page 07). They interact, so search both together with `GridSearchCV`, which tries every combination with cross-validation and keeps the best." },
    { type: "p", text: "Search the whole pipeline, not just the SVC, so each fold learns its own imputer, encoder and scaler. Inside a pipeline, a setting is named `step__parameter`: `svm__C` is the `C` of the step called `svm`." },
    { type: "callout", tone: "note", title: "Your earlier drafts are loaded", text: "When you press Run checks, your saved code from tasks 0 to 6 runs first, so `hour6_frame` and `build_svm_pipeline` from task 6 are already defined here. Call them; do not copy them. If task 6 is not saved or does not pass, this task will fail too." },
    { type: "h2", text: "What to write" },
    { type: "ul", items: [
      "`svm_param_grid()` returns a dictionary with exactly two keys, `svm__C` and `svm__gamma`, each a list of at least three values. Spread them on a log scale, for example `[0.1, 1, 10]` and `[0.01, 0.1, \"scale\"]`.",
      "`tune_svm(X, y)` builds `GridSearchCV(build_svm_pipeline(), svm_param_grid(), scoring=\"roc_auc\", cv=StratifiedKFold(n_splits=4, shuffle=True, random_state=0))`, fits it on `X, y`, and returns the fitted search.",
      "Stratified means every fold keeps the same share of deteriorations as the whole table. ROC AUC (from the scikit-learn module) scores how well the model ranks the patients who deteriorated above those who did not, without picking a threshold: 0.5 is a coin flip, 1.0 is perfect.",
    ] },
    { type: "callout", tone: "note", title: "Points · 10 | Time · 45 min", text: "The checker tunes on the first 360 rows and checks the grid, the scoring, the seeded four-fold split, and that every combination ran. A 3 × 3 grid with 4 folds is 36 fits; bigger grids take longer in the browser." },
  ] },
  { slug: "handle-imbalance", file: "8-handle_imbalance.py", number: 8, level: 2, title: "Treat missed deterioration seriously", points: 8, minutes: 35, summary: "Use balanced class weights and report sensitivity and specificity, not just accuracy.", testFile: "08_handle_imbalance.py", needsCohorts: true, timeoutMs: 60000, starter: practiceStarters["handle-imbalance"], blocks: [
    { type: "p", text: "Read concept page 09, section 3. Deterioration is the less common outcome. Accuracy (the share of all calls that are right) can look fine while the model misses many patients who get worse. `class_weight='balanced'` makes a mistake on the rarer class cost more, in proportion to how rare it is." },
    { type: "p", text: "Two numbers say more than accuracy. **Sensitivity**: of the patients who really deteriorated, what share did the model flag? **Specificity**: of the patients who were fine, what share did the model leave alone? Worked: true labels `[1, 1, 0, 0]`, predictions `[1, 0, 1, 0]`. One of two deteriorations caught: sensitivity 0.5. One of two fine patients left alone: specificity 0.5." },
    { type: "callout", tone: "note", title: "Your earlier drafts are loaded", text: "`hour6_frame` and `build_svm_pipeline` from task 6 run before your code. `build_svm_pipeline(class_weight=\"balanced\")` is all the model needs." },
    { type: "h2", text: "What to write" },
    { type: "ul", items: [
      "`fit_balanced_svm(X, y)` builds the task-6 pipeline with `class_weight=\"balanced\"`, fits it on `X, y`, and returns the fitted pipeline.",
      "`sensitivity_specificity(y_true, predicted)` returns `{\"sensitivity\": ..., \"specificity\": ...}` as plain Python floats. If a denominator is 0 (for example, no fine patients at all), that rate is `0.0`. `confusion_matrix(y_true, predicted, labels=[0, 1]).ravel()` gives you `tn, fp, fn, tp` in that order.",
    ] },
    { type: "callout", tone: "note", title: "Points · 8 | Time · 35 min", text: "The checker fits on the first 400 rows, reads the `class_weight` of the `svm` step, and tries the worked example above plus a case with no negatives." },
  ] },
  { slug: "calibrated-probabilities", file: "9-calibrated_probabilities.py", number: 9, level: 2, title: "Turn scores into probabilities", points: 10, minutes: 45, summary: "Calibrate an SVM, then choose a sensitivity threshold using training data only.", testFile: "09_calibrated_probabilities.py", needsCohorts: true, timeoutMs: 90000, starter: practiceStarters["calibrated-probabilities"], blocks: [
    { type: "p", text: "Read concept page 08 first. An SVM score ranks patients but is not a probability. Platt scaling fits a small sigmoid on top of the scores so they become probabilities between 0 and 1. Then you pick the alarm threshold on training data, never after looking at the test labels." },
    { type: "callout", tone: "note", title: "Your earlier drafts are loaded", text: "`hour6_frame` and `build_svm_pipeline` from task 6 run before your code." },
    { type: "h2", text: "What to write" },
    { type: "ul", items: [
      "`fit_calibrated_svm(X, y)` wraps `build_svm_pipeline(class_weight=\"balanced\")` in `CalibratedClassifierCV(..., method=\"sigmoid\", cv=3)`, fits it on `X, y`, and returns it. Deterministic means the same data gives the same model every run: the SVC already has `random_state=0`, and a whole-number `cv` splits the rows the same way each time.",
      "`threshold_for_sensitivity(y_true, probability, target=0.80)` tries each distinct probability value as a threshold, from highest to lowest, and returns the first (so the highest) one where `probability >= threshold` catches at least `target` of the true positives. Return it as a float. If there are no positives at all, or no value works, return `0.0`.",
    ] },
    { type: "h2", text: "Work the threshold by hand once" },
    { type: "p", text: "Labels `[1, 1, 1, 0]`, probabilities `[0.9, 0.7, 0.4, 0.8]`, target 2/3. Try 0.9: catches 1 of 3 positives, not enough. Try 0.8: still 1 of 3 (0.8 belongs to a negative). Try 0.7: catches 2 of 3, which meets 2/3. Return `0.7`." },
    { type: "callout", tone: "note", title: "Points · 10 | Time · 45 min", text: "The checker fits on the first 360 rows, checks that `predict_proba` returns two columns that add up to 1, that the balanced SVM is inside, and tries the worked example above. Calibration fits several SVMs, so a run can take a little while." },
  ] },
  { slug: "patient-time-split", file: "10-patient_time_split.py", number: 10, level: 2, title: "Keep patients on one side of time", points: 8, minutes: 35, summary: "Split by each patient's first admission, so one person cannot appear in both train and test.", testFile: "10_patient_time_split.py", needsCohorts: true, timeoutMs: 60000, starter: practiceStarters["patient-time-split"], blocks: [
    { type: "p", text: "Read concept page 10, “Time splits”. Rows from the same patient look alike. If one admission is in training and another is in test, the model is partly tested on someone it has already met, and the score is too optimistic. So split patients, not rows, and hold out the patients who arrived last." },
    { type: "h2", text: "The recipe" },
    { type: "ol", items: [
      "If `test_fraction` is not strictly between 0 and 1, raise `ValueError`.",
      "For each `patient_id`, find their earliest `admission_time`: `df.groupby(\"patient_id\")[\"admission_time\"].min()`.",
      "Sort the patients by that earliest time; break ties by patient id (as text).",
      "The number of test patients is `math.ceil(test_fraction × number of patients)`, at least 1 and at most one fewer than the number of patients.",
      "The last that-many patients in the sorted order are test patients. Return `(train, test)`: every row of a test patient goes to test, every other row to train. Keep the original row labels (index) by selecting with `df.loc[...]`, and return copies.",
    ] },
    { type: "p", text: "Worked: 8 patients and `test_fraction=0.25` give ceil(2.0) = 2 test patients, the two whose first admission came last. A patient whose first visit was early stays in training even if they came back after everyone else." },
    { type: "callout", tone: "note", title: "Points · 8 | Time · 35 min", text: "The checker adds two late repeat visits from early patients to the end of the table. A row-based split such as `df.iloc[:-n]` would put those repeats in test and fail. It also expects 150 test patients from the full export, and a `ValueError` for a fraction of 1.0." },
  ] },
  { slug: "svm-early-warning", file: "11-train_svm_early_warning.py", number: 11, level: 3, title: "Project: ship an SVM early-warning score", points: 16, minutes: 75, summary: "Train on earlier patients, fix a 0.80-sensitivity threshold, test once, and compare with logistic regression.", testFile: "11_train_svm_early_warning.py", needsCohorts: true, timeoutMs: 120000, starter: practiceStarters["svm-early-warning"], blocks: [
    { type: "p", text: "This is the whole workflow from concept pages 06 to 10 in one function. Hold out the latest quarter of patients, make every choice (preprocessing, calibration, threshold) using only the earlier training patients, then report once on the held-out patients. A logistic-regression baseline, trained and thresholded the same way, tells you whether the more flexible SVM bought anything." },
    { type: "callout", tone: "note", title: "Your earlier drafts are loaded", text: "Your saved code from tasks 0 to 10 runs first, so `hour6_frame`, `build_svm_pipeline`, `sensitivity_specificity`, `threshold_for_sensitivity` and `patient_time_split` are all available. Build on them." },
    { type: "h2", text: "The steps" },
    { type: "ol", items: [
      "Read the file: `pd.read_csv(path, na_values=[\"not_drawn\"], parse_dates=[\"admission_time\"])`.",
      "Split with `patient_time_split(df, test_fraction=0.25)`, then use `hour6_frame` on each side.",
      "Build an SVM that outputs probabilities, for example the balanced task-6 pipeline wrapped in `CalibratedClassifierCV` as in task 9. Fit it on training patients only.",
      "Get probabilities for the training patients and choose the threshold with `threshold_for_sensitivity(..., 0.80)`. Better: use `cross_val_predict(..., method=\"predict_proba\")` from the scikit-learn module, so each training patient is scored by a model that did not see them; in-sample probabilities tend to look too confident.",
      "Do the same for a logistic regression: the same `prep` step followed by `LogisticRegression(max_iter=1000)`, its own threshold chosen on training patients.",
      "Only now score the held-out patients. For each model report sensitivity, specificity (at its threshold) and ROC AUC (`roc_auc_score` on the probabilities), all as floats.",
    ] },
    { type: "h2", text: "What to return" },
    { type: "p", text: "`train_svm_early_warning(path)` returns a dictionary with five keys: `model` (the fitted SVM, which must have `predict_proba`), `threshold` (a probability strictly between 0 and 1), `features` (the 13 hour-6 column names), `metrics` and `logistic_metrics` (each `{\"sensitivity\": ..., \"specificity\": ..., \"auc\": ...}` on the held-out patients)." },
    { type: "h2", text: "How it is graded" },
    { type: "ul", items: [
      "The checker runs your function on `admissions.csv` and on a second export you cannot see, `admissions_b.csv`. Hard-coded numbers will not survive the second file.",
      "It rebuilds the same patient split itself, rescores your `model` on the held-out patients at your `threshold`, and your reported SVM numbers must match exactly.",
      "On both files, the SVM must reach held-out sensitivity of at least 0.65 and specificity of at least 0.35.",
      "No preprocessing step may be fitted on more rows than the training patients, and the model may only use the 13 hour-6 columns.",
      "It flips the held-out labels and runs your function again: the threshold must not change, which proves it came from training patients only.",
      "The logistic baseline must report valid numbers with an AUC of at least 0.5, close to what a standard logistic pipeline gets.",
    ] },
    { type: "callout", tone: "note", title: "Points · 16 | Time · 75 min", text: "This checker trains several models on two files and runs your function three times, so it can take a minute or two in the browser. When it passes, write the ward note: which columns you refused, where your threshold and probabilities came from, and one way this model could fail on a real ward." },
  ] },
];
