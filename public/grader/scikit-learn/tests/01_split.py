"""Task 1 checks: a stratified random split, and a split in time."""

import os

import numpy as np
import pandas as pd

_DATA = os.environ.get("ROUNDS_DATA", "/data")
_FEATURES = ["age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc",
             "diabetes", "heart_failure", "sex", "arrival_mode"]
_df = pd.read_csv(os.path.join(_DATA, "admissions.csv"), na_values=["not_drawn"], parse_dates=["admission_time"])
_X, _y = _df[_FEATURES].copy(), _df["deteriorated"].astype(int)

# Random, stratified.
_parts = random_split(_X, _y)
check("random_split returns four pieces", len(_parts) == 4, f"got {len(_parts)}")
_X_tr, _X_te, _y_tr, _y_te = _parts
check("75/25 by default", (len(_X_tr), len(_X_te)) == (450, 150), f"got {len(_X_tr)} and {len(_X_te)}")
check("X and y stay aligned", list(_X_tr.index) == list(_y_tr.index) and list(_X_te.index) == list(_y_te.index), "row labels differ between X and y")
check("no admission in both halves", not set(_X_tr.index) & set(_X_te.index), "train and test share rows")
_overall = _y.mean()
check(
    "stratified: both halves keep the prevalence",
    abs(_y_tr.mean() - _overall) < 0.01 and abs(_y_te.mean() - _overall) < 0.01,
    f"overall {_overall:.3f}, train {_y_tr.mean():.3f}, test {_y_te.mean():.3f}",
)
_again = random_split(_X, _y)
check("same seed, same split", list(_again[1].index) == list(_X_te.index), "random_state is not being passed through")
_other = random_split(_X, _y, seed=1)
check("different seed, different split", list(_other[1].index) != list(_X_te.index), "seed is ignored")
_small = random_split(_X, _y, test_size=0.2)
check("test_size is respected", len(_small[1]) == 120, f"test_size=0.2 gave {len(_small[1])} test rows")

# In time.
_shuffled = _df.sample(frac=1.0, random_state=3)
_before = _shuffled.copy()
_train, _test = temporal_split(_shuffled)
check("temporal_split: 450 earlier and 150 later", (len(_train), len(_test)) == (450, 150), f"got {len(_train)} and {len(_test)}")
check(
    "every training admission comes before every test admission",
    _train["admission_time"].max() <= _test["admission_time"].min(),
    f"latest train {_train['admission_time'].max()}, earliest test {_test['admission_time'].min()}",
)
_latest = set(_df.sort_values(["admission_time", "patient_id"]).index[-150:])
check("the test set is the latest 150 admissions, even from shuffled input", set(_test.index) == _latest, "sort by time inside the function")
_relabeled = _df.set_axis(_df.index + 1000)
_rl_train, _rl_test = temporal_split(_relabeled)
check(
    "original index is kept",
    set(_rl_train.index) | set(_rl_test.index) == set(_relabeled.index),
    "do not reset_index: the row labels tie each prediction back to its admission",
)
check("the input frame is not reordered", _shuffled.index.equals(_before.index), "sort a copy, not the caller's frame")
_tr10, _te10 = temporal_split(_df, 0.1)
check("test_fraction=0.1 gives 60 test rows", len(_te10) == 60, f"got {len(_te10)}")
for _bad in (0, 1, -0.2, 1.5):
    try:
        temporal_split(_df, _bad)
        check(f"test_fraction={_bad} raises ValueError", False, "no error")
    except ValueError:
        check(f"test_fraction={_bad} raises ValueError", True)
