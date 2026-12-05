"""Task 4 checks: a baseline and three model families, compared by cross-validation."""

import os

import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator
from sklearn.dummy import DummyClassifier
from sklearn.model_selection import StratifiedKFold, cross_val_score

_DATA = os.environ.get("ROUNDS_DATA", "/data")
_FEATURES = ["age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc",
             "diabetes", "heart_failure", "sex", "arrival_mode"]
_df = pd.read_csv(os.path.join(_DATA, "admissions.csv"), na_values=["not_drawn"], parse_dates=["admission_time"])
_train = _df.sort_values(["admission_time", "patient_id"], kind="stable").iloc[:450]
_X, _y = _train[_FEATURES].copy(), _train["deteriorated"].astype(int)
_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)

_models = candidate_models()
_needed = {"baseline", "logistic", "tree", "forest"}
check("candidates: baseline, logistic, tree, forest", _needed <= set(_models), f"got {sorted(_models)}")
check("every candidate is a scikit-learn estimator", all(isinstance(m, BaseEstimator) for m in _models.values()), str({k: type(v).__name__ for k, v in _models.items()}))
check("the baseline is a DummyClassifier", isinstance(_models.get("baseline"), DummyClassifier), type(_models.get("baseline")).__name__)
_fitted = [name for name, m in _models.items() if any(attr.endswith("_") and not attr.startswith("_") for attr in vars(m))]
check("candidates are handed over unfitted", not _fitted, f"already fitted: {_fitted}")

_results = compare_models(_X, _y, _cv)
check("compare_models returns a DataFrame", isinstance(_results, pd.DataFrame), type(_results).__name__)
check("columns are mean_auc and std_auc", {"mean_auc", "std_auc"} <= set(_results.columns), str(list(_results.columns)))
check("one row per candidate, named by its key", set(_results.index) == set(_models), str(list(_results.index)))
check("best model first", list(_results["mean_auc"]) == sorted(_results["mean_auc"], reverse=True), str(_results["mean_auc"].round(4).to_dict()))
check(
    "the baseline scores 0.5: it ignores the features",
    abs(float(_results.loc["baseline", "mean_auc"]) - 0.5) < 1e-9,
    f"baseline mean_auc {float(_results.loc['baseline', 'mean_auc']):.4f}",
)

for _name in ("logistic", "tree"):
    _honest = cross_val_score(build_pipeline(_models[_name]), _X, _y, cv=_cv, scoring="roc_auc")
    _got = float(_results.loc[_name, "mean_auc"])
    check(
        f"{_name}: score is the pipeline cross-validated on the given folds",
        abs(_got - _honest.mean()) < 1e-6,
        f"got {_got:.6f}, expected {_honest.mean():.6f}. Preprocessing has to be refit inside each fold, so pass build_pipeline(model) to cross_val_score.",
    )
    check(f"{_name}: std is across folds", abs(float(_results.loc[_name, "std_auc"]) - _honest.std()) < 1e-6, f"expected {_honest.std():.6f}")

_best = best_model_name(_results)
check("best_model_name picks the highest mean_auc", _best == _results["mean_auc"].idxmax(), f"got {_best!r}")
check(
    "the winner beats the baseline by at least 0.2 AUC",
    float(_results["mean_auc"].max()) >= 0.7,
    f"best {float(_results['mean_auc'].max()):.3f}",
)
_toy = pd.DataFrame({"mean_auc": [0.6, 0.9, 0.7], "std_auc": [0, 0, 0]}, index=["a", "b", "c"])
check("best_model_name works on any results table", best_model_name(_toy) == "b", f"got {best_model_name(_toy)!r}")
