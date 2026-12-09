"""Answer key for SVM practice tasks 6–11. Run ``pnpm test:svm`` to verify it."""

import math
import os

import numpy as np
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, roc_auc_score
from sklearn.model_selection import GridSearchCV, StratifiedKFold, cross_val_predict
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.svm import SVC

TARGET = "deteriorated"
NUMERIC = ["age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc", "diabetes", "heart_failure"]
CATEGORICAL = ["sex", "arrival_mode"]
HOUR6_FEATURES = NUMERIC + CATEGORICAL


def hour6_frame(df):
    return df[HOUR6_FEATURES].copy(), df[TARGET].astype(int).copy()


def build_svm_pipeline(C=1.0, gamma="scale", class_weight=None):
    numeric = Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())])
    categorical = Pipeline([("impute", SimpleImputer(strategy="most_frequent")), ("onehot", OneHotEncoder(handle_unknown="ignore"))])
    prep = ColumnTransformer([("num", numeric, NUMERIC), ("cat", categorical, CATEGORICAL)])
    return Pipeline([("prep", prep), ("svm", SVC(C=C, gamma=gamma, class_weight=class_weight, probability=False, random_state=0))])


def svm_param_grid():
    return {"svm__C": [0.1, 1.0, 10.0], "svm__gamma": [0.01, 0.1, "scale"]}


def tune_svm(X, y):
    cv = StratifiedKFold(n_splits=4, shuffle=True, random_state=0)
    return GridSearchCV(build_svm_pipeline(), svm_param_grid(), scoring="roc_auc", cv=cv).fit(X, y)


def fit_balanced_svm(X, y):
    return build_svm_pipeline(class_weight="balanced").fit(X, y)


def sensitivity_specificity(y_true, predicted):
    tn, fp, fn, tp = confusion_matrix(y_true, predicted, labels=[0, 1]).ravel()
    return {"sensitivity": float(tp / (tp + fn)) if tp + fn else 0.0, "specificity": float(tn / (tn + fp)) if tn + fp else 0.0}


def fit_calibrated_svm(X, y):
    # The calibrator owns the folds; each fold receives a fresh full pipeline.
    model = build_svm_pipeline(class_weight="balanced")
    return CalibratedClassifierCV(model, method="sigmoid", cv=3).fit(X, y)


def threshold_for_sensitivity(y_true, probability, target=0.80):
    y_true, probability = np.asarray(y_true), np.asarray(probability, dtype=float)
    positives = int((y_true == 1).sum())
    if positives == 0:
        return 0.0
    for threshold in np.unique(probability)[::-1]:
        if ((probability[y_true == 1] >= threshold).sum() / positives) >= target:
            return float(threshold)
    return 0.0


def patient_time_split(df, test_fraction=0.25):
    if not 0 < test_fraction < 1:
        raise ValueError("test_fraction must be in (0, 1)")
    first = df.groupby("patient_id", sort=False)["admission_time"].min()
    patients = sorted(first.index, key=lambda patient: (first[patient], str(patient)))
    n_test = min(max(math.ceil(len(patients) * test_fraction), 1), len(patients) - 1)
    test_ids = set(patients[-n_test:])
    return df.loc[~df["patient_id"].isin(test_ids)].copy(), df.loc[df["patient_id"].isin(test_ids)].copy()


def _metrics(y, probability, threshold):
    out = sensitivity_specificity(y, np.asarray(probability) >= threshold)
    out["auc"] = float(roc_auc_score(y, probability))
    return out


def train_svm_early_warning(path):
    df = pd.read_csv(path, na_values=["not_drawn"], parse_dates=["admission_time"])
    train, test = patient_time_split(df)
    X_train, y_train = hour6_frame(train)
    X_test, y_test = hour6_frame(test)
    # Out-of-fold probabilities make threshold selection independent of each fitted fold.
    cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=0)
    # Platt scaling done in the open, as concept page 08 recommends:
    # ensemble=False keeps one final SVM plus one sigmoid fitted on honest
    # out-of-fold scores (explicit calibration, rather than SVC(probability=True), keeps the method visible).
    def calibrated_svm():
        return CalibratedClassifierCV(build_svm_pipeline(class_weight="balanced"), method="sigmoid", cv=3, ensemble=False)

    train_probability = cross_val_predict(calibrated_svm(), X_train, y_train, cv=cv, method="predict_proba")[:, 1]
    threshold = threshold_for_sensitivity(y_train, train_probability, 0.80)
    model = calibrated_svm().fit(X_train, y_train)
    test_probability = model.predict_proba(X_test)[:, 1]
    logistic = Pipeline([("prep", build_svm_pipeline().named_steps["prep"]), ("model", LogisticRegression(max_iter=1000, random_state=0))]).fit(X_train, y_train)
    logistic_train_probability = cross_val_predict(
        Pipeline([("prep", build_svm_pipeline().named_steps["prep"]), ("model", LogisticRegression(max_iter=1000, random_state=0))]),
        X_train,
        y_train,
        cv=cv,
        method="predict_proba",
    )[:, 1]
    logistic_threshold = threshold_for_sensitivity(y_train, logistic_train_probability, 0.80)
    logistic_probability = logistic.predict_proba(X_test)[:, 1]
    return {"model": model, "threshold": float(threshold), "features": list(HOUR6_FEATURES), "metrics": _metrics(y_test, test_probability, threshold), "logistic_metrics": _metrics(y_test, logistic_probability, logistic_threshold)}
