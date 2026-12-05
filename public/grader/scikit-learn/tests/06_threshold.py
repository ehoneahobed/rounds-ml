"""Task 6 checks: out-of-fold probabilities, a threshold rule, and the bedside metrics."""

import math
import os

import numpy as np
import pandas as pd
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.tree import DecisionTreeClassifier

_DATA = os.environ.get("ROUNDS_DATA", "/data")
_FEATURES = ["age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc",
             "diabetes", "heart_failure", "sex", "arrival_mode"]
_df = pd.read_csv(os.path.join(_DATA, "admissions.csv"), na_values=["not_drawn"], parse_dates=["admission_time"])
_train = _df.sort_values(["admission_time", "patient_id"], kind="stable").iloc[:450]
_X, _y = _train[_FEATURES].copy(), _train["deteriorated"].astype(int)
_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)

_pipe = build_pipeline(DecisionTreeClassifier(max_depth=6, min_samples_leaf=5, random_state=0))
_oof = np.asarray(out_of_fold_proba(_pipe, _X, _y, _cv))
check("one probability per training row", _oof.shape == (len(_X),), str(_oof.shape))
_expected = cross_val_predict(_pipe, _X, _y, cv=_cv, method="predict_proba")[:, 1]
check("they are the class-1 out-of-fold probabilities", np.allclose(_oof, _expected, atol=1e-12), "cross_val_predict(..., method='predict_proba')[:, 1]")
_in_sample = _pipe.fit(_X, _y).predict_proba(_X)[:, 1]
check("not the in-sample probabilities", np.abs(_oof - _in_sample).mean() > 0.01, "predicting the rows a model was fit on flatters it")

_cases = [
    ([1, 1, 0, 0], [0.9, 0.6, 0.6, 0.2], 1.0, 0.6),
    ([1, 1, 0, 0], [0.9, 0.6, 0.6, 0.2], 0.5, 0.9),
    ([1, 0, 1, 0, 1], [0.8, 0.7, 0.4, 0.3, 0.1], 0.6, 0.4),
    ([0, 0, 0], [0.9, 0.5, 0.1], 0.8, 0.0),
]
for _truth, _proba, _target, _want in _cases:
    _got = threshold_for_sensitivity(_truth, _proba, _target)
    check(f"threshold_for_sensitivity({_truth}, {_proba}, {_target}) == {_want}", isinstance(_got, float) and abs(_got - _want) < 1e-12, f"got {_got!r}")
_got = threshold_for_sensitivity(np.array([1, 0, 1]), np.array([0.7, 0.2, 0.5]))
check("accepts numpy arrays, target defaults to 0.80", abs(_got - 0.5) < 1e-12, f"got {_got!r}")

_m = alarm_metrics([1, 1, 0, 0, 1, 0], [0.9, 0.4, 0.6, 0.1, 0.7, 0.3], 0.5)
_want = {"sensitivity": 2 / 3, "specificity": 2 / 3, "ppv": 2 / 3, "npv": 2 / 3}
check("alarm_metrics has the six keys", set(_m) >= {"sensitivity", "specificity", "ppv", "npv", "auc", "brier"}, str(sorted(_m)))
for _key, _value in _want.items():
    check(f"{_key} at 0.5", abs(float(_m.get(_key, -1)) - _value) < 1e-12, f"got {_m.get(_key)}")
check("auc", abs(float(_m.get("auc", -1)) - 8 / 9) < 1e-12, f"got {_m.get('auc')}, expected {8 / 9:.4f}")
check("brier", abs(float(_m.get("brier", -1)) - 0.92 / 6) < 1e-12, f"got {_m.get('brier')}, expected {0.92 / 6:.4f}")
_edge = alarm_metrics([1, 0, 1, 0], [0.2, 0.1, 0.3, 0.4], 0.95)
check("no alarms: PPV is 0, not a crash", _edge["ppv"] == 0.0 and _edge["sensitivity"] == 0.0 and _edge["specificity"] == 1.0, str(_edge))
check("a probability equal to the threshold is an alarm", alarm_metrics([1, 0], [0.5, 0.2], 0.5)["sensitivity"] == 1.0, ">= threshold")
