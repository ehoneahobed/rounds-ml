"""Task 2 checks: one ColumnTransformer that turns the raw hour-6 columns into numbers."""

import os

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer

_DATA = os.environ.get("ROUNDS_DATA", "/data")
_NUMERIC = ["age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc", "diabetes", "heart_failure"]
_FEATURES = _NUMERIC + ["sex", "arrival_mode"]
_df = pd.read_csv(os.path.join(_DATA, "admissions.csv"), na_values=["not_drawn"], parse_dates=["admission_time"])
_ordered = _df.sort_values(["admission_time", "patient_id"], kind="stable")
_train, _test = _ordered.iloc[:450], _ordered.iloc[450:]
_X_tr, _X_te = _train[_FEATURES].copy(), _test[_FEATURES].copy()


def _dense(matrix):
    return matrix.toarray() if hasattr(matrix, "toarray") else np.asarray(matrix)


_pre = build_preprocessor()
check("returns a ColumnTransformer", isinstance(_pre, ColumnTransformer), type(_pre).__name__)
check("returned unfitted", not hasattr(_pre, "transformers_"), "build it here; fit it on training rows later")
_names = [name for name, _, _ in _pre.transformers]
check("transformers are named num and cat", _names == ["num", "cat"], f"got {_names}")

_pre.fit(_X_tr)
_out = _dense(_pre.transform(_X_te))
_cols = list(_pre.get_feature_names_out())
_expected = (
    [f"num__{name}" for name in _NUMERIC]
    + ["num__missingindicator_lactate", "num__missingindicator_wbc"]
    + ["cat__sex_F", "cat__sex_M", "cat__arrival_mode_ambulance", "cat__arrival_mode_transfer", "cat__arrival_mode_walk_in"]
)
check("18 output columns with the expected names", _cols == _expected, f"got {_cols}")
check("no NaN reaches the model", not np.isnan(_out).any(), f"{int(np.isnan(_out).sum())} NaN cells after transform")
check("same number of rows out as in", _out.shape[0] == len(_X_te), f"{_out.shape[0]} rows")

if _cols == _expected:
    _train_out = _dense(_pre.transform(_X_tr))
    _age = _cols.index("num__age")
    check(
        "numeric columns are standardized on the training rows",
        abs(_train_out[:, _age].mean()) < 1e-9 and abs(_train_out[:, _age].std() - 1) < 1e-9,
        f"train age mean {_train_out[:, _age].mean():.4f}, std {_train_out[:, _age].std():.4f}",
    )

    _lac = _cols.index("num__lactate")
    _flag = _cols.index("num__missingindicator_lactate")
    _probe = _X_te.iloc[[0, 0]].copy()
    _probe.iloc[0, _probe.columns.get_loc("lactate")] = np.nan
    _probe.iloc[1, _probe.columns.get_loc("lactate")] = _X_tr["lactate"].median()
    _probe_out = _dense(_pre.transform(_probe))
    check(
        "a missing lactate is filled with the training median",
        abs(_probe_out[0, _lac] - _probe_out[1, _lac]) < 1e-9,
        "strategy='median' on the numeric imputer",
    )
    check("and the gap is flagged in its own column", _probe_out[0, _flag] != _probe_out[1, _flag], "add_indicator=True keeps the fact that lactate was not drawn")

    _odd = _X_te.iloc[[0]].copy()
    _odd["arrival_mode"] = "helicopter"
    try:
        _odd_out = _dense(_pre.transform(_odd))
        _arrival = [_cols.index(c) for c in _cols if c.startswith("cat__arrival_mode_")]
        check("an arrival mode never seen in training is all zeros, not an error", np.allclose(_odd_out[0, _arrival], 0), str(_odd_out[0, _arrival]))
    except Exception as error:  # noqa: BLE001
        check("an arrival mode never seen in training is all zeros, not an error", False, f"{error!r}. OneHotEncoder(handle_unknown='ignore')")

    _blank = _X_te.iloc[[0]].copy()
    _blank["sex"] = np.nan
    _mode = _X_tr["sex"].mode()[0]
    _blank_out = _dense(_pre.transform(_blank))
    check(f"a blank sex is filled with the most frequent value ({_mode})", _blank_out[0, _cols.index(f"cat__sex_{_mode}")] == 1, "SimpleImputer(strategy='most_frequent') before the encoder")

_wide = _test.copy()
_wide_out = _dense(_pre.transform(_wide))
check("extra columns in the frame are dropped, not encoded", _wide_out.shape[1] == len(_cols), f"{_wide_out.shape[1]} columns from the full export")
