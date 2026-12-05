"""Task 7 checks: the hour-6 score, scored on later admissions of two exports."""

import os

import numpy as np
import pandas as pd
from sklearn.pipeline import Pipeline

_DATA = os.environ.get("ROUNDS_DATA", "/data")
_ALLOWED = {"age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc",
            "diabetes", "heart_failure", "sex", "arrival_mode"}
_SENSITIVITY_BAR = 0.70
_SPECIFICITY_BAR = 0.60

for _name in ("admissions.csv", "admissions_b.csv"):
    _label = "export A" if _name == "admissions.csv" else "export B (not shown)"
    _path = os.path.join(_DATA, _name)
    _df = pd.read_csv(_path, na_values=["not_drawn"], parse_dates=["admission_time"])
    _ordered = _df.sort_values(["admission_time", "patient_id"], kind="stable")
    _train, _test = _ordered.iloc[:450], _ordered.iloc[450:]

    _bundle = train_hour6(_path)
    check(f"{_label}: train_hour6 returns model, threshold, features", isinstance(_bundle, dict) and {"model", "threshold", "features"} <= set(_bundle), f"got {type(_bundle).__name__}")
    _model, _threshold, _features = _bundle["model"], _bundle["threshold"], list(_bundle["features"])
    check(f"{_label}: the model is a fitted Pipeline", isinstance(_model, Pipeline) and hasattr(_model, "classes_"), f"got {type(_model).__name__}")
    check(f"{_label}: features are hour-6 columns only", bool(_features) and set(_features) <= _ALLOWED, f"not allowed: {sorted(set(_features) - _ALLOWED)}" if set(_features) - _ALLOWED else "")
    _seen = list(getattr(_model, "feature_names_in_", []))
    check(f"{_label}: the pipeline was fit on exactly those columns", _seen == _features, "" if _seen == _features else f"fit on {_seen}")
    check(f"{_label}: threshold is a probability strictly between 0 and 1", isinstance(_threshold, float) and 0 < _threshold < 1, f"threshold {_threshold!r}")

    _scored = predict_new(_bundle, _test)
    check(f"{_label}: predict_new keeps the row labels", isinstance(_scored, pd.DataFrame) and list(_scored.index) == list(_test.index), "")
    check(f"{_label}: columns probability and alarm", list(getattr(_scored, "columns", [])) == ["probability", "alarm"], str(list(getattr(_scored, "columns", []))))
    _alarm = _scored["alarm"].to_numpy().astype(bool)
    _truth = _test["deteriorated"].to_numpy() == 1
    check(f"{_label}: alarm is probability >= threshold", np.array_equal(_alarm, _scored["probability"].to_numpy() >= _threshold), "")
    _sens = (_alarm & _truth).sum() / _truth.sum()
    _spec = (~_alarm & ~_truth).sum() / (~_truth).sum()
    check(f"{_label}: sensitivity on the latest 150 admissions >= {_SENSITIVITY_BAR}", _sens >= _SENSITIVITY_BAR, f"sensitivity {_sens:.3f}")
    check(f"{_label}: specificity on the latest 150 admissions >= {_SPECIFICITY_BAR}", _spec >= _SPECIFICITY_BAR, f"specificity {_spec:.3f}")

    if _name == "admissions.csv":
        _messy = _test.iloc[:5].copy()
        _messy = _messy[list(reversed(_messy.columns))]
        _messy.loc[_messy.index[0], "arrival_mode"] = "helicopter"
        _messy.loc[_messy.index[1], "lactate"] = np.nan
        _messy.loc[_messy.index[2], "sex"] = np.nan
        try:
            _out = predict_new(_bundle, _messy)
            check("new rows: shuffled columns, an unseen arrival mode, and blanks still score", _out["probability"].between(0, 1).all(), "")
        except Exception as error:  # noqa: BLE001
            check("new rows: shuffled columns, an unseen arrival mode, and blanks still score", False, repr(error))

        _file = "/tmp/hour6_bundle.joblib"
        save_bundle(_bundle, _file)
        _back = load_bundle(_file)
        _again = predict_new(_back, _test)
        check("a saved bundle reloads and gives the same probabilities", np.allclose(_again["probability"], _scored["probability"]), "")
        check("the reloaded threshold is the frozen one", _back["threshold"] == _threshold, f"{_back['threshold']} vs {_threshold}")
