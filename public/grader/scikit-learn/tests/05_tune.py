"""Task 5 checks: a grid search over pipeline parameters, scored by cross-validation."""

import itertools
import os

import numpy as np
import pandas as pd
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from sklearn.tree import DecisionTreeClassifier

_DATA = os.environ.get("ROUNDS_DATA", "/data")
_FEATURES = ["age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc",
             "diabetes", "heart_failure", "sex", "arrival_mode"]
_df = pd.read_csv(os.path.join(_DATA, "admissions.csv"), na_values=["not_drawn"], parse_dates=["admission_time"])
_train = _df.sort_values(["admission_time", "patient_id"], kind="stable").iloc[:450]
_X, _y = _train[_FEATURES].copy(), _train["deteriorated"].astype(int)
_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)

_grid = param_grid()
check("param_grid is a dict", isinstance(_grid, dict), type(_grid).__name__)
check("every key names the model step: model__<param>", bool(_grid) and all(str(k).startswith("model__") for k in _grid), str(list(_grid)))
check("at least two hyperparameters", len(_grid) >= 2, f"{len(_grid)}")
check("at least three values each", all(len(v) >= 3 for v in _grid.values()), str({k: len(v) for k, v in _grid.items()}))
try:
    build_pipeline(DecisionTreeClassifier()).set_params(**{k: v[0] for k, v in _grid.items()})
    check("every key is a real DecisionTreeClassifier parameter", True)
except ValueError as error:
    check("every key is a real DecisionTreeClassifier parameter", False, str(error)[:200])

_search = tune(_X, _y, _cv)
check("tune returns a GridSearchCV", isinstance(_search, GridSearchCV), type(_search).__name__)
check("it was fit", hasattr(_search, "cv_results_"), "call .fit(X, y) before returning")
check("scored on ROC AUC", _search.scoring == "roc_auc", f"scoring={_search.scoring!r}")
check("the estimator is the pipeline with a tree", isinstance(_search.estimator.named_steps.get("model"), DecisionTreeClassifier), str(_search.estimator))
_size = int(np.prod([len(v) for v in _grid.values()]))
check("every combination was tried", len(_search.cv_results_["params"]) == _size, f"{len(_search.cv_results_['params'])} of {_size}")
check("five folds per combination", _search.n_splits_ == 5, f"n_splits_={_search.n_splits_}")
check("the winner was refit on all training rows", _search.best_estimator_.named_steps["model"].tree_.n_node_samples[0] == len(_X), "refit=True (the default)")
check("best_score_ is the top mean_test_score", abs(_search.best_score_ - max(_search.cv_results_["mean_test_score"])) < 1e-12, "")
check("tuning found a useful tree (CV AUC > 0.85)", _search.best_score_ > 0.85, f"best CV AUC {_search.best_score_:.3f}")

_top = top_configs(_search, 3)
check("top_configs returns k rows", isinstance(_top, pd.DataFrame) and len(_top) == 3, f"{type(_top).__name__} with {len(_top) if hasattr(_top, '__len__') else '?'} rows")
_need = {"params", "mean_test_score", "std_test_score", "rank_test_score"}
check("with params, scores, and rank", _need <= set(getattr(_top, "columns", [])), str(list(getattr(_top, "columns", []))))
if _need <= set(getattr(_top, "columns", [])) and len(_top) == 3:
    check("sorted best first", list(_top["rank_test_score"]) == sorted(_top["rank_test_score"]), str(list(_top["rank_test_score"])))
    check("first row is best_params_", _top["params"].iloc[0] == _search.best_params_, f"{_top['params'].iloc[0]} vs {_search.best_params_}")
    check("index starts at 0", list(_top.index) == [0, 1, 2], str(list(_top.index)))
