"""Project checker: hidden export, training-only scaling, no future columns."""

import os
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

DATA = os.environ.get("ROUNDS_DATA", "/data")
LEGAL = {"age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc", "diabetes", "heart_failure", "sex", "arrival_mode"}

for filename in ("admissions.csv", "admissions_b.csv"):
    label = "export A" if filename == "admissions.csv" else "hidden export B"
    # Record every scaler fit while the student's function runs. A scaler that
    # sees all 600 rows learned from future patients, even if its final score is
    # excellent. Calibration folds are smaller than the earlier-patient slice.
    scaler_sizes = []
    original_fit = StandardScaler.fit
    def watched_fit(self, X, y=None, sample_weight=None):
        scaler_sizes.append(len(X))
        return original_fit(self, X, y=y, sample_weight=sample_weight)
    StandardScaler.fit = watched_fit
    try:
        result = train_svm_early_warning(os.path.join(DATA, filename))
    finally:
        StandardScaler.fit = original_fit
    check(f"{label}: result has project fields", isinstance(result, dict) and {"model", "threshold", "features", "metrics", "logistic_metrics"} <= set(result), str(type(result)))
    if not isinstance(result, dict) or not {"model", "threshold", "features", "metrics", "logistic_metrics"} <= set(result):
        continue
    features = list(result["features"])
    check(f"{label}: only hour-6 features", bool(features) and set(features) <= LEGAL, str(features))
    model = result["model"]
    check(f"{label}: a fitted pipeline or calibrated pipeline", hasattr(model, "predict_proba") and hasattr(model, "classes_"), type(model).__name__)
    check(f"{label}: threshold is a probability", 0.0 < float(result["threshold"]) < 1.0, str(result["threshold"]))
    check(f"{label}: no scaler fit includes future patients", max(scaler_sizes, default=0) <= 450, str(scaler_sizes))
    for key in ("sensitivity", "specificity", "auc"):
        check(f"{label}: reports SVM {key}", key in result["metrics"] and isinstance(result["metrics"][key], float), str(result["metrics"]))
        check(f"{label}: reports logistic {key}", key in result["logistic_metrics"] and isinstance(result["logistic_metrics"][key], float), str(result["logistic_metrics"]))
    check(f"{label}: future sensitivity is useful", result["metrics"]["sensitivity"] >= 0.65, str(result["metrics"]))
    check(f"{label}: future specificity is useful", result["metrics"]["specificity"] >= 0.35, str(result["metrics"]))
    # Score the returned model ourselves. Reported values must describe these
    # held-out rows, rather than fixed numbers copied from one export.
    raw = pd.read_csv(os.path.join(DATA, filename), na_values=["not_drawn"], parse_dates=["admission_time"])
    _, held_out = patient_time_split(raw)
    probability = model.predict_proba(held_out[features])[:, list(model.classes_).index(1)]
    observed = sensitivity_specificity(held_out["deteriorated"].astype(int), probability >= result["threshold"])
    check(f"{label}: reported held-out sensitivity is real", abs(observed["sensitivity"] - result["metrics"]["sensitivity"]) < 1e-9, str(observed))
    check(f"{label}: reported held-out specificity is real", abs(observed["specificity"] - result["metrics"]["specificity"]) < 1e-9, str(observed))

# Directly probe fitting discipline on export A. The fitted scaler must be based on
# earlier patients only, not on the whole file. CalibratedClassifierCV stores clones.
df = pd.read_csv(os.path.join(DATA, "admissions.csv"), na_values=["not_drawn"], parse_dates=["admission_time"])
result = train_svm_early_warning(os.path.join(DATA, "admissions.csv"))
model = result["model"]
calibrators = getattr(model, "calibrated_classifiers_", [])
if calibrators:
    base = calibrators[0].estimator
    scaler = base.named_steps["prep"].named_transformers_["num"].named_steps["scale"]
    train, _ = patient_time_split(df)
    expected = train["age"].mean()
    check("project scaler learned from earlier patients, not all data", abs(float(scaler.mean_[0]) - df.age.mean()) > 1e-3, "calibration-fold scaler is never allowed to use all rows")
else:
    check("project exposes calibrated estimators", False, "use CalibratedClassifierCV or probability=True")
