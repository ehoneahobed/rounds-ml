"""Task 0 checks: read the export the way the dictionary says, then cut X and y."""

import csv
import os

import pandas as pd

_DATA = os.environ.get("ROUNDS_DATA", "/data")
_FEATURES = ["age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc",
             "diabetes", "heart_failure", "sex", "arrival_mode"]
_LEAKS = {"patient_id", "hospital_id", "admission_time", "lactate_h30", "los_days",
          "discharge_disposition", "death_in_hospital", "icu_transfer", "deteriorated"}


def _raw(name):
    with open(os.path.join(_DATA, name), encoding="utf-8") as handle:
        return list(csv.DictReader(handle))


for _name in ("admissions.csv", "admissions_b.csv"):
    _rows = _raw(_name)
    _label = "export A" if _name == "admissions.csv" else "export B (not shown)"
    try:
        _df = load_admissions(os.path.join(_DATA, _name))
    except Exception as error:  # noqa: BLE001
        check(f"{_label}: load_admissions runs", False, repr(error))
        continue
    check(f"{_label}: returns a DataFrame", isinstance(_df, pd.DataFrame), type(_df).__name__)
    check(f"{_label}: every row and column", _df.shape == (len(_rows), 22), f"got {_df.shape}, expected ({len(_rows)}, 22)")
    _not_drawn = sum(row["lactate"] == "not_drawn" for row in _rows)
    check(
        f"{_label}: lactate is numeric",
        pd.api.types.is_float_dtype(_df["lactate"]),
        f"dtype is {_df['lactate'].dtype}. A column with 'not_drawn' in it reads as text until you tell read_csv it means missing.",
    )
    check(
        f"{_label}: 'not_drawn' became NaN",
        int(_df["lactate"].isna().sum()) == _not_drawn,
        f"{int(_df['lactate'].isna().sum())} missing lactates, expected {_not_drawn}",
    )
    _blank_wbc = sum(row["wbc"] == "" for row in _rows)
    check(f"{_label}: blank white counts are NaN", int(_df["wbc"].isna().sum()) == _blank_wbc, f"{int(_df['wbc'].isna().sum())} vs {_blank_wbc}")
    check(
        f"{_label}: admission_time is a datetime",
        pd.api.types.is_datetime64_any_dtype(_df["admission_time"]),
        f"dtype is {_df['admission_time'].dtype}. Sorting text timestamps works until a format changes. Parse them.",
    )

    try:
        _X, _y = feature_frame(_df)
    except Exception as error:  # noqa: BLE001
        check(f"{_label}: feature_frame runs", False, repr(error))
        continue
    check(f"{_label}: X has the hour-6 features, in order", list(_X.columns) == _FEATURES, f"got {list(_X.columns)}")
    check(f"{_label}: no identifier, label, or end-of-stay column in X", not (_LEAKS & set(_X.columns)), str(sorted(_LEAKS & set(_X.columns))))
    check(f"{_label}: y is the deteriorated column", getattr(_y, "name", None) == "deteriorated", f"name is {getattr(_y, 'name', None)!r}")
    check(f"{_label}: y is integer 0/1", pd.api.types.is_integer_dtype(_y) and set(_y.unique()) <= {0, 1}, f"dtype {getattr(_y, 'dtype', '?')}")
    check(f"{_label}: one label per row", len(_X) == len(_y) == len(_rows), f"{len(_X)} rows in X, {len(_y)} labels")
    check(f"{_label}: the input frame is not changed", _df.shape[1] == 22, f"df now has {_df.shape[1]} columns")
