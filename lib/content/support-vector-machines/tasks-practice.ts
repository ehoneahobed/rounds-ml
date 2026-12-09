import type { Task } from "@/lib/content/types";
import { practiceStarters } from "@/lib/content/support-vector-machines/starters-practice";

/** Practice SVM tasks, numbers 6 to 11. See the plan at the top of tasks.ts. */
export const practiceTasks: Task[] = [
  { slug: "build-svm-pipeline", file: "6-build_svm_pipeline.py", number: 6, level: 2, title: "Build a scaled SVM pipeline", points: 10, minutes: 45, summary: "Use only information available at hour 6, then scale it inside an SVC pipeline.", testFile: "06_build_svm_pipeline.py", needsCohorts: true, timeoutMs: 60000, starter: practiceStarters["build-svm-pipeline"], blocks: [
    { type: "p", text: "SVMs compare distances. A one-year change in age must not outweigh a one-unit change in lactate merely because age is numerically larger. Put scaling inside the pipeline so it learns from training rows only." },
    { type: "h2", text: "What to write" },
    { type: "ul", items: ["`hour6_frame(df)` returns the legal hour-6 feature frame and integer deteriorated label.", "`build_svm_pipeline(C=1.0, gamma='scale', class_weight=None)` returns an unfitted Pipeline named `prep`, then `svm`. The preprocessor median-imputes and standardizes numeric columns and one-hot encodes the two categorical columns.", "No identifier, timestamp, future lab, outcome, length-of-stay, or discharge column is a feature."] },
    { type: "callout", tone: "warn", title: "Leakage is still leakage after scaling", text: "`lactate_h30`, `los_days`, disposition, ICU transfer, and death happen after the hour-6 decision. A good-looking score that uses them is not an early-warning model." },
  ] },
  { slug: "tune-svm", file: "7-tune_svm.py", number: 7, level: 2, title: "Tune C and gamma", points: 10, minutes: 45, summary: "Use stratified cross-validation and ROC AUC to choose an RBF SVM without touching the future test set.", testFile: "07_tune_svm.py", needsCohorts: true, timeoutMs: 90000, starter: practiceStarters["tune-svm"], blocks: [
    { type: "p", text: "`C` controls how strongly the SVM penalizes margin violations. `gamma` controls how local an RBF boundary is. Search both inside the full preprocessing pipeline: each fold must learn its own imputer, encoder, and scaler." },
    { type: "h2", text: "What to write" },
    { type: "ul", items: ["`svm_param_grid()` returns at least three candidate values for both `svm__C` and `svm__gamma`.", "`tune_svm(X, y)` fits and returns `GridSearchCV` with `StratifiedKFold(n_splits=4, shuffle=True, random_state=0)`, `scoring='roc_auc'`, and a fixed SVC seed."] },
  ] },
  { slug: "handle-imbalance", file: "8-handle_imbalance.py", number: 8, level: 2, title: "Treat missed deterioration seriously", points: 8, minutes: 35, summary: "Use balanced class weights and report sensitivity and specificity, not just accuracy.", testFile: "08_handle_imbalance.py", needsCohorts: true, timeoutMs: 60000, starter: practiceStarters["handle-imbalance"], blocks: [
    { type: "p", text: "The positive outcome is less common. Accuracy can look fine while a classifier misses patients who deteriorate. `class_weight='balanced'` increases the cost of missing the minority class." },
    { type: "h2", text: "What to write" },
    { type: "ul", items: ["`fit_balanced_svm(X, y)` fits a scaled RBF SVM with `class_weight='balanced'`.", "`sensitivity_specificity(y_true, predicted)` returns a dictionary with float `sensitivity` and `specificity`. Treat a zero denominator as 0.0."] },
  ] },
  { slug: "calibrated-probabilities", file: "9-calibrated_probabilities.py", number: 9, level: 2, title: "Turn scores into probabilities", points: 10, minutes: 45, summary: "Calibrate an SVM, then choose a sensitivity threshold using training data only.", testFile: "09_calibrated_probabilities.py", needsCohorts: true, timeoutMs: 90000, starter: practiceStarters["calibrated-probabilities"], blocks: [
    { type: "p", text: "An SVM margin ranks cases but is not automatically a probability. Calibration maps margins to probabilities. Pick an operational threshold on training data; never choose it after seeing the future test labels." },
    { type: "h2", text: "What to write" },
    { type: "ul", items: ["`fit_calibrated_svm(X, y)` returns a fitted calibrated, class-balanced SVM with deterministic settings.", "`threshold_for_sensitivity(y_true, probability, target=0.80)` returns the highest observed probability that catches at least the requested share of positives using `>=`."] },
  ] },
  { slug: "patient-time-split", file: "10-patient_time_split.py", number: 10, level: 2, title: "Keep patients on one side of time", points: 8, minutes: 35, summary: "Split by each patient's first admission, so one person cannot appear in both train and test.", testFile: "10_patient_time_split.py", needsCohorts: true, timeoutMs: 60000, starter: practiceStarters["patient-time-split"], blocks: [
    { type: "p", text: "Rows from the same patient are correlated. If one admission is in training and another is in test, the evaluation is too optimistic. Assign a patient according to their earliest admission, then hold out the latest patients." },
    { type: "h2", text: "What to write" },
    { type: "p", text: "`patient_time_split(df, test_fraction=0.25)` returns `(train, test)`. Sort patients by their earliest `admission_time` (then patient id), put every row for the last `ceil(fraction × patients)` patients in test, and reject fractions outside `(0, 1)`." },
  ] },
  { slug: "svm-early-warning", file: "11-train_svm_early_warning.py", number: 11, level: 3, title: "Project: ship an SVM early-warning score", points: 16, minutes: 75, summary: "Train on earlier patients, fix a 0.80-sensitivity threshold, test once, and compare with logistic regression.", testFile: "11_train_svm_early_warning.py", needsCohorts: true, timeoutMs: 120000, starter: practiceStarters["svm-early-warning"], blocks: [
    { type: "p", text: "This is the complete workflow: use `patient_time_split(df, test_fraction=0.25)` to hold out the latest quarter of patients, make every calibration and threshold choice using training patients only, then report once on the held-out patients. The logistic baseline tells you whether the more flexible SVM bought anything useful." },
    { type: "h2", text: "What to write" },
    { type: "ul", items: ["`train_svm_early_warning(path)` returns a dictionary containing fitted `model`, `threshold`, `features`, test `metrics`, and `logistic_metrics`.", "Use `patient_time_split(df, test_fraction=0.25)` exactly. Fit every preprocessing and calibration step only on its earlier training patients. Choose the SVM threshold and the logistic-regression threshold separately on those training patients at sensitivity 0.80, then report sensitivity, specificity, and AUC on its later held-out patients.", "Use only hour-6 columns. The checker reruns your function on a hidden second export, so do not hard-code scores or a threshold."] },
  ] },
];
