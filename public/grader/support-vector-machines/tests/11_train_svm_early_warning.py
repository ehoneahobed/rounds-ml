"""Project checker: honest time split, training-only fitting, and real reports."""

import os
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

DATA = os.environ.get("ROUNDS_DATA", "/data")
NUMERIC_COLUMNS = ["age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc", "diabetes", "heart_failure"]
CATEGORICAL_COLUMNS = ["sex", "arrival_mode"]
HOUR6_COLUMNS = NUMERIC_COLUMNS + CATEGORICAL_COLUMNS
LEGAL = set(HOUR6_COLUMNS)


def logistic_pipeline():
    """The prescribed, independently rebuilt baseline for the comparison."""
    numeric = Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())])
    categorical = Pipeline([("impute", SimpleImputer(strategy="most_frequent")), ("onehot", OneHotEncoder(handle_unknown="ignore"))])
    prep = ColumnTransformer([("num", numeric, NUMERIC_COLUMNS), ("cat", categorical, CATEGORICAL_COLUMNS)])
    return Pipeline([("prep", prep), ("model", LogisticRegression(max_iter=1000, random_state=0))])


for filename in ("admissions.csv", "admissions_b.csv"):
    label = "export A" if filename == "admissions.csv" else "hidden export B"
    # Pipelines and column transformers are the boundary where preprocessing
    # learns from raw rows. Watching both catches an all-data imputer, encoder,
    # MinMax/Robust scaler, or StandardScaler—not only StandardScaler.fit.
    fit_sizes = []
    original_pipeline_fit = Pipeline.fit
    original_transformer_fit = ColumnTransformer.fit

    def watched_pipeline_fit(self, X, y=None, **params):
        fit_sizes.append(len(X))
        return original_pipeline_fit(self, X, y, **params)

    def watched_transformer_fit(self, X, y=None, **params):
        fit_sizes.append(len(X))
        return original_transformer_fit(self, X, y, **params)

    Pipeline.fit = watched_pipeline_fit
    ColumnTransformer.fit = watched_transformer_fit
    try:
        result = train_svm_early_warning(os.path.join(DATA, filename))
    finally:
        Pipeline.fit = original_pipeline_fit
        ColumnTransformer.fit = original_transformer_fit

    check(f"{label}: result has project fields", isinstance(result, dict) and {"model", "threshold", "features", "metrics", "logistic_metrics"} <= set(result), str(type(result)))
    if not isinstance(result, dict) or not {"model", "threshold", "features", "metrics", "logistic_metrics"} <= set(result):
        continue
    features = list(result["features"])
    check(f"{label}: uses the canonical hour-6 feature set", set(features) == LEGAL and len(features) == len(LEGAL), str(features))
    model = result["model"]
    check(f"{label}: fitted model returns probabilities", hasattr(model, "predict_proba") and hasattr(model, "classes_"), type(model).__name__)
    check(f"{label}: threshold is a probability", 0.0 < float(result["threshold"]) < 1.0, str(result["threshold"]))
    check(f"{label}: no preprocessing fit includes future patients", max(fit_sizes, default=0) <= 450, str(fit_sizes))
    for key in ("sensitivity", "specificity", "auc"):
        check(f"{label}: reports SVM {key}", key in result["metrics"] and isinstance(result["metrics"][key], float), str(result["metrics"]))
        check(f"{label}: reports logistic {key}", key in result["logistic_metrics"] and isinstance(result["logistic_metrics"][key], float), str(result["logistic_metrics"]))
    check(f"{label}: future sensitivity is useful", result["metrics"]["sensitivity"] >= 0.65, str(result["metrics"]))
    check(f"{label}: future specificity is useful", result["metrics"]["specificity"] >= 0.35, str(result["metrics"]))

    # Recompute both reports from the returned SVM and an independently rebuilt
    # logistic baseline. This rejects copied metrics and gives the baseline its
    # own training-only 0.80-sensitivity operating threshold.
    raw = pd.read_csv(os.path.join(DATA, filename), na_values=["not_drawn"], parse_dates=["admission_time"])
    train, held_out = patient_time_split(raw)
    X_train, y_train = hour6_frame(train)
    probability = model.predict_proba(held_out[HOUR6_COLUMNS])[:, list(model.classes_).index(1)]
    observed = sensitivity_specificity(held_out["deteriorated"].astype(int), probability >= result["threshold"])
    check(f"{label}: reported held-out sensitivity is real", abs(observed["sensitivity"] - result["metrics"]["sensitivity"]) < 1e-9, str(observed))
    check(f"{label}: reported held-out specificity is real", abs(observed["specificity"] - result["metrics"]["specificity"]) < 1e-9, str(observed))

    cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=0)
    logistic_train_probability = cross_val_predict(logistic_pipeline(), X_train, y_train, cv=cv, method="predict_proba")[:, 1]
    logistic_threshold = threshold_for_sensitivity(y_train, logistic_train_probability, 0.80)
    logistic = logistic_pipeline().fit(X_train, y_train)
    logistic_probability = logistic.predict_proba(held_out[HOUR6_COLUMNS])[:, 1]
    logistic_observed = _metrics(held_out["deteriorated"].astype(int), logistic_probability, logistic_threshold)
    check(f"{label}: logistic baseline is independently scored", all(abs(logistic_observed[key] - result["logistic_metrics"][key]) < 1e-9 for key in logistic_observed), str(logistic_observed))


# The final SVM Pipeline is fit once on all earlier-patient rows. Its scaler's
# exact mean must therefore equal the median-imputed earlier-patient mean.
df = pd.read_csv(os.path.join(DATA, "admissions.csv"), na_values=["not_drawn"], parse_dates=["admission_time"])
result = train_svm_early_warning(os.path.join(DATA, "admissions.csv"))
model = result["model"]
if isinstance(model, Pipeline) and "prep" in model.named_steps:
    scaler = model.named_steps["prep"].named_transformers_["num"].named_steps["scale"]
    train, _ = patient_time_split(df)
    expected = train[NUMERIC_COLUMNS].fillna(train[NUMERIC_COLUMNS].median()).mean().to_numpy()
    check("project scaler learned the earlier-patient rows exactly", np.allclose(scaler.mean_, expected), str(scaler.mean_))
else:
    check("project exposes a fitted Pipeline for audit", False, type(model).__name__)
