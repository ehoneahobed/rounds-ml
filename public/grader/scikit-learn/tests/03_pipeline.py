"""Task 3 checks: preprocessing and model in one Pipeline, fit on earlier admissions only."""

import os

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import Pipeline

_DATA = os.environ.get("ROUNDS_DATA", "/data")
_df = pd.read_csv(os.path.join(_DATA, "admissions.csv"), na_values=["not_drawn"], parse_dates=["admission_time"])
_ordered = _df.sort_values(["admission_time", "patient_id"], kind="stable")

_model = LogisticRegression(max_iter=1000)
_pipe = build_pipeline(_model)
check("build_pipeline returns a Pipeline", isinstance(_pipe, Pipeline), type(_pipe).__name__)
check("steps are prep then model", [name for name, _ in _pipe.steps] == ["prep", "model"], str([name for name, _ in _pipe.steps]))
check("the model step is a copy of the one passed in", _pipe.named_steps.get("model") is not _model, "use sklearn.base.clone(model)")

_result = fit_on_past(_df, _model)
check("fit_on_past returns (pipeline, X_test, y_test)", isinstance(_result, tuple) and len(_result) == 3, type(_result).__name__)
_fitted, _X_te, _y_te = _result
check("the caller's estimator is still unfitted", not hasattr(_model, "coef_"), "fitting the pipeline fitted your argument too. clone it.")
check("the test set is the latest 150 admissions", list(_X_te.index) == list(_ordered.index[450:]), "use temporal_split")
check("y_test lines up with X_test", list(_y_te.index) == list(_X_te.index), "")

_prep = _fitted[:-1]
_cols = list(_prep.get_feature_names_out())
_train_X = _ordered.iloc[:450][_X_te.columns]
_all_X = _df[_X_te.columns]
if "num__age" in _cols:
    _age = _cols.index("num__age")
    _train_out = _prep.transform(_train_X)
    _all_out = _prep.transform(_all_X)
    _train_out = _train_out.toarray() if hasattr(_train_out, "toarray") else _train_out
    _all_out = _all_out.toarray() if hasattr(_all_out, "toarray") else _all_out
    check(
        "the scaler learned its mean from the training rows only",
        abs(_train_out[:, _age].mean()) < 1e-9 and abs(_all_out[:, _age].mean()) > 1e-6,
        f"mean scaled age: {_train_out[:, _age].mean():.5f} on train, {_all_out[:, _age].mean():.5f} on all rows",
    )
else:
    check("the scaler learned its mean from the training rows only", False, "no num__age column: finish task 2 first")

check("the model saw 18 columns", getattr(_fitted.named_steps["model"], "n_features_in_", None) == 18, str(getattr(_fitted.named_steps["model"], "n_features_in_", None)))
_proba = _fitted.predict_proba(_X_te)
check("predict_proba works on the raw test frame, NaN and text included", _proba.shape == (150, 2), str(_proba.shape))
_auc = roc_auc_score(_y_te, _proba[:, 1])
check("logistic regression ranks later patients well (AUC > 0.80)", _auc > 0.80, f"AUC {_auc:.3f}")
