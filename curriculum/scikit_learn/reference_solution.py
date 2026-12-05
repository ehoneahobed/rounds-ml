"""Answer key for the scikit-learn module. Do the tasks before you read this.

The sections follow the tasks in order, and the browser prepends earlier drafts
the same way, so later sections call functions defined above them. The checkers
in ``public/grader/scikit-learn/tests`` run against this file in Pyodide:

    npm run test:scikit-learn
"""

from __future__ import annotations

# --- Task 0 · load the export ------------------------------------------------

import pandas as pd

TARGET = "deteriorated"
NUMERIC = [
    "age",
    "hr",
    "sbp",
    "rr",
    "temp",
    "spo2",
    "lactate",
    "creatinine",
    "wbc",
    "diabetes",
    "heart_failure",
]
CATEGORICAL = ["sex", "arrival_mode"]
FEATURES = NUMERIC + CATEGORICAL


def load_admissions(path: str) -> pd.DataFrame:
    """Read the export: ``not_drawn`` is missing, and ``admission_time`` is a datetime."""
    return pd.read_csv(path, na_values=["not_drawn"], parse_dates=["admission_time"])


def feature_frame(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.Series]:
    """Return ``(X, y)``: the hour-6 features in ``FEATURES`` order, and the label as int."""
    return df[FEATURES].copy(), df[TARGET].astype(int)


# --- Task 1 · hold out data --------------------------------------------------

from sklearn.model_selection import train_test_split


def random_split(X, y, test_size: float = 0.25, seed: int = 0):
    """Stratified random split. Returns ``X_train, X_test, y_train, y_test``."""
    return train_test_split(X, y, test_size=test_size, random_state=seed, stratify=y)


def temporal_split(df: pd.DataFrame, test_fraction: float = 0.25) -> tuple[pd.DataFrame, pd.DataFrame]:
    """The latest ``round(len(df) * test_fraction)`` admissions are the test set.

    Sort by ``admission_time`` then ``patient_id``. Keep the original index.
    ``test_fraction`` outside ``(0, 1)`` raises ``ValueError``.
    """
    if not 0 < test_fraction < 1:
        raise ValueError("test_fraction must be in (0, 1)")
    ordered = df.sort_values(["admission_time", "patient_id"], kind="stable")
    n_train = len(ordered) - round(len(ordered) * test_fraction)
    return ordered.iloc[:n_train], ordered.iloc[n_train:]


# --- Task 2 · the preprocessor -----------------------------------------------

from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


def build_preprocessor() -> ColumnTransformer:
    """Unfitted. ``num``: median impute with indicators, then scale. ``cat``: mode, then one-hot."""
    numeric = Pipeline(
        [
            ("impute", SimpleImputer(strategy="median", add_indicator=True)),
            ("scale", StandardScaler()),
        ]
    )
    categorical = Pipeline(
        [
            ("impute", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore")),
        ]
    )
    return ColumnTransformer([("num", numeric, NUMERIC), ("cat", categorical, CATEGORICAL)])


# --- Task 3 · one pipeline, fit on the past ----------------------------------

from sklearn.base import clone


def build_pipeline(model) -> Pipeline:
    """``prep`` then ``model``. The model is cloned so the caller's object stays unfitted."""
    return Pipeline([("prep", build_preprocessor()), ("model", clone(model))])


def fit_on_past(df: pd.DataFrame, model, test_fraction: float = 0.25):
    """Fit on the earlier admissions only. Returns ``(pipeline, X_test, y_test)``."""
    train, test = temporal_split(df, test_fraction)
    X_train, y_train = feature_frame(train)
    X_test, y_test = feature_frame(test)
    return build_pipeline(model).fit(X_train, y_train), X_test, y_test


# --- Task 4 · compare model families -----------------------------------------

from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier


def candidate_models() -> dict:
    """Four unfitted estimators, one of them a baseline that ignores the features."""
    return {
        "baseline": DummyClassifier(strategy="prior"),
        "logistic": LogisticRegression(max_iter=1000),
        "tree": DecisionTreeClassifier(max_depth=4, min_samples_leaf=15, random_state=0),
        "forest": RandomForestClassifier(n_estimators=100, min_samples_leaf=5, random_state=0),
    }


def compare_models(X, y, cv) -> pd.DataFrame:
    """Cross-validated ROC AUC of each candidate inside ``build_pipeline``. Best first."""
    rows = {}
    for name, model in candidate_models().items():
        scores = cross_val_score(build_pipeline(model), X, y, cv=cv, scoring="roc_auc")
        rows[name] = {"mean_auc": scores.mean(), "std_auc": scores.std()}
    return pd.DataFrame.from_dict(rows, orient="index").sort_values("mean_auc", ascending=False)


def best_model_name(results: pd.DataFrame) -> str:
    """The row label with the highest ``mean_auc``."""
    return str(results["mean_auc"].idxmax())


# --- Task 5 · tune with a grid -----------------------------------------------

from sklearn.model_selection import GridSearchCV


def param_grid() -> dict:
    """Pipeline parameters are ``<step>__<param>``. The model step is ``model``."""
    return {
        "model__max_depth": [2, 3, 4, 5, 6],
        "model__min_samples_leaf": [5, 10, 20, 40],
    }


def tune(X, y, cv) -> GridSearchCV:
    """Grid-search a decision tree inside the pipeline on ROC AUC, refit on all of ``X``."""
    search = GridSearchCV(
        build_pipeline(DecisionTreeClassifier(random_state=0)),
        param_grid(),
        scoring="roc_auc",
        cv=cv,
    )
    return search.fit(X, y)


def top_configs(search: GridSearchCV, k: int = 5) -> pd.DataFrame:
    """The ``k`` best rows of ``cv_results_``: params, mean and std test score, rank."""
    table = pd.DataFrame(search.cv_results_)
    columns = ["params", "mean_test_score", "std_test_score", "rank_test_score"]
    return table.sort_values("rank_test_score", kind="stable").head(k)[columns].reset_index(drop=True)


# --- Task 6 · from probability to alarm --------------------------------------

import numpy as np
from sklearn.metrics import brier_score_loss, confusion_matrix, roc_auc_score
from sklearn.model_selection import cross_val_predict


def out_of_fold_proba(pipe, X, y, cv) -> np.ndarray:
    """Class-1 probability for every training row, each from a fold that did not see it."""
    return cross_val_predict(pipe, X, y, cv=cv, method="predict_proba")[:, 1]


def threshold_for_sensitivity(y_true, proba, target: float = 0.80) -> float:
    """Highest observed probability that, used as ``proba >= t``, keeps sensitivity >= target.

    Returns 0.0 when no threshold does (including when there are no positives).
    """
    y_true = np.asarray(y_true)
    proba = np.asarray(proba, dtype=float)
    positives = int((y_true == 1).sum())
    if positives == 0:
        return 0.0
    for threshold in np.unique(proba)[::-1]:
        caught = int(((proba >= threshold) & (y_true == 1)).sum())
        if caught / positives >= target:
            return float(threshold)
    return 0.0


def _rate(numerator: int, denominator: int) -> float:
    return float(numerator / denominator) if denominator else 0.0


def alarm_metrics(y_true, proba, threshold: float) -> dict:
    """Sensitivity, specificity, PPV, NPV at the threshold, plus AUC and Brier score."""
    y_true = np.asarray(y_true)
    proba = np.asarray(proba, dtype=float)
    alarm = (proba >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_true, alarm, labels=[0, 1]).ravel()
    return {
        "sensitivity": _rate(tp, tp + fn),
        "specificity": _rate(tn, tn + fp),
        "ppv": _rate(tp, tp + fp),
        "npv": _rate(tn, tn + fn),
        "auc": float(roc_auc_score(y_true, proba)),
        "brier": float(brier_score_loss(y_true, proba)),
    }


# --- Task 7 · ship the hour-6 score ------------------------------------------

import joblib
from sklearn.model_selection import StratifiedKFold


def train_hour6(path: str) -> dict:
    """Fit the hour-6 score on the earlier 75% of the export and freeze its threshold.

    The threshold comes from out-of-fold training probabilities at sensitivity
    0.80. The later 25% is never touched here.
    """
    train, _ = temporal_split(load_admissions(path), 0.25)
    X, y = feature_frame(train)
    pipe = build_pipeline(LogisticRegression(max_iter=1000))
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
    threshold = threshold_for_sensitivity(y, out_of_fold_proba(pipe, X, y, cv), 0.80)
    pipe.fit(X, y)
    return {"model": pipe, "threshold": threshold, "features": list(FEATURES)}


def predict_new(bundle: dict, rows: pd.DataFrame) -> pd.DataFrame:
    """Score new admissions. Columns ``probability`` and ``alarm``, on the index of ``rows``."""
    probability = bundle["model"].predict_proba(rows[bundle["features"]])[:, 1]
    return pd.DataFrame(
        {"probability": probability, "alarm": probability >= bundle["threshold"]},
        index=rows.index,
    )


def save_bundle(bundle: dict, path: str) -> None:
    joblib.dump(bundle, path)


def load_bundle(path: str) -> dict:
    return joblib.load(path)
