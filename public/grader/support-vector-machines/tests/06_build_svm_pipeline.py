import os
import numpy as np
import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

DATA = os.environ.get("ROUNDS_DATA", "/data")
LEGAL = {"age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc", "diabetes", "heart_failure", "sex", "arrival_mode"}
df = pd.read_csv(os.path.join(DATA, "admissions.csv"), na_values=["not_drawn"], parse_dates=["admission_time"])


def numeric_scaler(preprocessor, numeric_columns):
    """Find the numeric StandardScaler without prescribing student step names.

    ``ColumnTransformer`` keeps the original column selection with each fitted
    transformer.  That is a stable contract, unlike an instructional name such
    as ``num`` or ``scale`` which students are free to change.
    """
    for _, transformer, columns in preprocessor.transformers_:
        if set(columns) != set(numeric_columns):
            continue
        if isinstance(transformer, StandardScaler):
            return transformer
        if isinstance(transformer, Pipeline):
            for step in transformer.named_steps.values():
                if isinstance(step, StandardScaler):
                    return step
    return None


X, y = hour6_frame(df)
check("hour6_frame uses only legal columns", list(X.columns) and set(X.columns) <= LEGAL, str(list(X.columns)))
check("hour6_frame copies the feature table", X is not df and y.dtype.kind in "iu", str(y.dtype))
pipe = build_svm_pipeline()
check("build_svm_pipeline returns prep then svm", isinstance(pipe, Pipeline) and list(pipe.named_steps) == ["prep", "svm"], str(pipe))
check("model is an RBF SVC", isinstance(pipe.named_steps.get("svm"), SVC) and pipe.named_steps["svm"].kernel == "rbf", str(pipe.named_steps.get("svm")))
train, test = X.iloc[:450], X.iloc[450:]
pipe.fit(train, y.iloc[:450])
check("pipeline accepts raw missing and categorical rows", pipe.predict(test).shape == (150,), "")
# The checker fitted this pipeline above, so inspect the fitted scaler rather
# than trusting a student global such as NUMERIC.  Median imputation happens
# before scaling, therefore this is the exact mean the scaler should learn.
numeric = ["age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc", "diabetes", "heart_failure"]
expected = train[numeric].fillna(train[numeric].median()).mean().to_numpy()
scaler = numeric_scaler(pipe.named_steps["prep"], numeric)
check("numeric preprocessing includes a StandardScaler", scaler is not None, str(pipe.named_steps["prep"]))
check(
    "numeric scaler learns only the rows passed to Pipeline.fit",
    scaler is not None and scaler.mean_.shape == expected.shape and np.allclose(scaler.mean_, expected),
    str(getattr(scaler, "mean_", None)),
)
