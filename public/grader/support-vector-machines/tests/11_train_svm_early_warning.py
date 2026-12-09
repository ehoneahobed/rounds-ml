"""Project checker: honest time split, training-only fitting, and real reports."""

import os
import math
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.metrics import confusion_matrix, roc_auc_score

DATA = os.environ.get("ROUNDS_DATA", "/data")
NUMERIC_COLUMNS = ["age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc", "diabetes", "heart_failure"]
CATEGORICAL_COLUMNS = ["sex", "arrival_mode"]
HOUR6_COLUMNS = NUMERIC_COLUMNS + CATEGORICAL_COLUMNS
LEGAL = set(HOUR6_COLUMNS)


def model_input_columns(model):
    """Return raw DataFrame columns recorded by a pipeline or calibrator.

    CalibratedClassifierCV deliberately wraps fitted estimator clones, so the
    input metadata may live below the returned model rather than on it.
    """
    seen = set()

    def visit(estimator):
        if id(estimator) in seen:
            return None
        seen.add(id(estimator))
        columns = getattr(estimator, "feature_names_in_", None)
        if columns is not None:
            return list(columns)
        if isinstance(estimator, Pipeline):
            for step in estimator.named_steps.values():
                found = visit(step)
                if found is not None:
                    return found
        for attribute in ("estimator", "base_estimator"):
            child = getattr(estimator, attribute, None)
            if child is not None:
                found = visit(child)
                if found is not None:
                    return found
        for calibrated in getattr(estimator, "calibrated_classifiers_", []):
            found = visit(getattr(calibrated, "estimator", None))
            if found is not None:
                return found
        return None

    return visit(model)


def logistic_pipeline():
    """A reference baseline used only to sanity-check the comparison report."""
    numeric = Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())])
    categorical = Pipeline([("impute", SimpleImputer(strategy="most_frequent")), ("onehot", OneHotEncoder(handle_unknown="ignore"))])
    prep = ColumnTransformer([("num", numeric, NUMERIC_COLUMNS), ("cat", categorical, CATEGORICAL_COLUMNS)])
    return Pipeline([("prep", prep), ("model", LogisticRegression(max_iter=1000, random_state=0))])


def reference_patient_time_split(df, test_fraction=0.25):
    """Rebuild the documented patient-level split without student helpers."""
    first = df.groupby("patient_id", sort=False)["admission_time"].min()
    patients = sorted(first.index, key=lambda patient: (first[patient], str(patient)))
    n_test = min(max(math.ceil(len(patients) * test_fraction), 1), len(patients) - 1)
    test_ids = set(patients[-n_test:])
    return df.loc[~df["patient_id"].isin(test_ids)].copy(), df.loc[df["patient_id"].isin(test_ids)].copy()


def reference_metrics(y_true, probability, threshold):
    """Score a report locally so checker correctness never depends on a submission."""
    y_true = np.asarray(y_true, dtype=int)
    predicted = np.asarray(probability, dtype=float) >= float(threshold)
    tn, fp, fn, tp = confusion_matrix(y_true, predicted, labels=[0, 1]).ravel()
    return {
        "sensitivity": float(tp / (tp + fn)) if tp + fn else 0.0,
        "specificity": float(tn / (tn + fp)) if tn + fp else 0.0,
        "auc": float(roc_auc_score(y_true, probability)),
    }


for filename in ("admissions.csv", "admissions_b.csv"):
    label = "export A" if filename == "admissions.csv" else "hidden export B"
    # Pipelines and column transformers are the boundary where preprocessing
    # learns from raw rows. Watching both catches an all-data imputer, encoder,
    # MinMax/Robust scaler, or StandardScaler—not only StandardScaler.fit.
    fit_sizes = []
    original_pipeline_fit = Pipeline.fit
    original_pipeline_fit_transform = Pipeline.fit_transform
    original_transformer_fit = ColumnTransformer.fit
    original_transformer_fit_transform = ColumnTransformer.fit_transform
    original_scaler_fit = StandardScaler.fit
    original_scaler_fit_transform = StandardScaler.fit_transform

    def watched_pipeline_fit(self, X, y=None, **params):
        fit_sizes.append(len(X))
        return original_pipeline_fit(self, X, y, **params)

    def watched_transformer_fit(self, X, y=None, **params):
        fit_sizes.append(len(X))
        return original_transformer_fit(self, X, y, **params)

    def watched_pipeline_fit_transform(self, X, y=None, **params):
        fit_sizes.append(len(X))
        return original_pipeline_fit_transform(self, X, y, **params)

    def watched_transformer_fit_transform(self, X, y=None, **params):
        fit_sizes.append(len(X))
        return original_transformer_fit_transform(self, X, y, **params)

    def watched_scaler_fit(self, X, y=None, **params):
        fit_sizes.append(len(X))
        return original_scaler_fit(self, X, y, **params)

    def watched_scaler_fit_transform(self, X, y=None, **params):
        fit_sizes.append(len(X))
        return original_scaler_fit_transform(self, X, y, **params)

    Pipeline.fit = watched_pipeline_fit
    Pipeline.fit_transform = watched_pipeline_fit_transform
    ColumnTransformer.fit = watched_transformer_fit
    ColumnTransformer.fit_transform = watched_transformer_fit_transform
    StandardScaler.fit = watched_scaler_fit
    StandardScaler.fit_transform = watched_scaler_fit_transform
    try:
        result = train_svm_early_warning(os.path.join(DATA, filename))
    finally:
        Pipeline.fit = original_pipeline_fit
        Pipeline.fit_transform = original_pipeline_fit_transform
        ColumnTransformer.fit = original_transformer_fit
        ColumnTransformer.fit_transform = original_transformer_fit_transform
        StandardScaler.fit = original_scaler_fit
        StandardScaler.fit_transform = original_scaler_fit_transform

    check(f"{label}: result has project fields", isinstance(result, dict) and {"model", "threshold", "features", "metrics", "logistic_metrics"} <= set(result), str(type(result)))
    if not isinstance(result, dict) or not {"model", "threshold", "features", "metrics", "logistic_metrics"} <= set(result):
        continue
    features = list(result["features"])
    check(f"{label}: uses the canonical hour-6 feature set", set(features) == LEGAL and len(features) == len(LEGAL), str(features))
    model = result["model"]
    check(f"{label}: fitted model returns probabilities", hasattr(model, "predict_proba") and hasattr(model, "classes_"), type(model).__name__)
    check(f"{label}: threshold is a probability", 0.0 < float(result["threshold"]) < 1.0, str(result["threshold"]))
    raw = pd.read_csv(os.path.join(DATA, filename), na_values=["not_drawn"], parse_dates=["admission_time"])
    train, held_out = reference_patient_time_split(raw)
    check(f"{label}: no preprocessing fit includes future patients", max(fit_sizes, default=0) <= len(train), str(fit_sizes))
    for key in ("sensitivity", "specificity", "auc"):
        check(f"{label}: reports SVM {key}", key in result["metrics"] and isinstance(result["metrics"][key], float), str(result["metrics"]))
        check(f"{label}: reports logistic {key}", key in result["logistic_metrics"] and isinstance(result["logistic_metrics"][key], float), str(result["logistic_metrics"]))
    check(f"{label}: future sensitivity is useful", result["metrics"]["sensitivity"] >= 0.65, str(result["metrics"]))
    check(f"{label}: future specificity is useful", result["metrics"]["specificity"] >= 0.35, str(result["metrics"]))

    # Recompute the SVM report from the returned model and the documented split.
    # This rejects copied metrics without relying on any student helper.
    recorded_columns = model_input_columns(model)
    if recorded_columns is not None:
        unexpected = sorted(set(recorded_columns) - LEGAL)
        check(
            f"{label}: model itself uses only hour-6 columns",
            set(recorded_columns) == LEGAL and len(recorded_columns) == len(LEGAL),
            f"recorded columns: {recorded_columns}; unexpected future columns: {unexpected}",
        )
    try:
        probability = model.predict_proba(held_out[HOUR6_COLUMNS])[:, list(model.classes_).index(1)]
    except Exception as error:
        check(
            f"{label}: model scores the canonical hour-6 frame",
            False,
            f"The returned model cannot score the documented columns: {error}",
        )
        continue
    observed = reference_metrics(held_out["deteriorated"], probability, result["threshold"])
    check(f"{label}: reported held-out sensitivity is real", abs(observed["sensitivity"] - result["metrics"]["sensitivity"]) < 1e-9, str(observed))
    check(f"{label}: reported held-out specificity is real", abs(observed["specificity"] - result["metrics"]["specificity"]) < 1e-9, str(observed))
    check(f"{label}: reported held-out AUC is real", abs(observed["auc"] - result["metrics"]["auc"]) < 1e-9, str(observed))

    # Selecting an operating point after looking at the held-out labels is
    # leakage, even if the final report is otherwise calculated honestly.
    # Change only those labels and rerun once: training data (and therefore a
    # training-chosen threshold) is identical, so the threshold must be too.
    # Run this audit on one export to keep the browser execution comfortably
    # inside the project time limit.
    if filename == "admissions.csv":
        threshold_audit = raw.copy()
        threshold_audit.loc[held_out.index, "deteriorated"] = 1 - threshold_audit.loc[held_out.index, "deteriorated"].astype(int)
        audit_path = os.path.join(DATA, "_svm_threshold_audit.csv")
        threshold_audit.to_csv(audit_path, index=False)
        try:
            audited_result = train_svm_early_warning(audit_path)
            unchanged = isinstance(audited_result, dict) and "threshold" in audited_result and abs(float(audited_result["threshold"]) - float(result["threshold"])) < 1e-12
        except Exception as error:
            unchanged = False
            audited_result = f"audit run failed: {error}"
        finally:
            if os.path.exists(audit_path):
                os.remove(audit_path)
        check(f"{label}: threshold is chosen without held-out labels", unchanged, str(audited_result))

    # Students may choose a valid LogisticRegression preprocessing/CV approach;
    # the brief does not prescribe one. Require a genuine, plausible held-out
    # comparison rather than an answer-key-specific set of floating-point values.
    baseline = logistic_pipeline().fit(train[HOUR6_COLUMNS], train["deteriorated"].astype(int))
    baseline_auc = roc_auc_score(held_out["deteriorated"].astype(int), baseline.predict_proba(held_out[HOUR6_COLUMNS])[:, 1])
    reported_baseline = result["logistic_metrics"]
    check(f"{label}: logistic baseline reports valid held-out metrics", all(0.0 <= reported_baseline[key] <= 1.0 for key in ("sensitivity", "specificity", "auc")), str(reported_baseline))
    check(f"{label}: logistic baseline is a meaningful comparison", reported_baseline["auc"] >= 0.5 and abs(reported_baseline["auc"] - baseline_auc) <= 0.20, str(reported_baseline))
