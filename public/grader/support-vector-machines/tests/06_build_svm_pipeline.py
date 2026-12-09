import os
import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.svm import SVC

DATA = os.environ.get("ROUNDS_DATA", "/data")
LEGAL = {"age", "hr", "sbp", "rr", "temp", "spo2", "lactate", "creatinine", "wbc", "diabetes", "heart_failure", "sex", "arrival_mode"}
df = pd.read_csv(os.path.join(DATA, "admissions.csv"), na_values=["not_drawn"], parse_dates=["admission_time"])
X, y = hour6_frame(df)
check("hour6_frame uses only legal columns", list(X.columns) and set(X.columns) <= LEGAL, str(list(X.columns)))
check("hour6_frame copies the feature table", X is not df and y.dtype.kind in "iu", str(y.dtype))
pipe = build_svm_pipeline()
check("build_svm_pipeline returns prep then svm", isinstance(pipe, Pipeline) and list(pipe.named_steps) == ["prep", "svm"], str(pipe))
check("model is an RBF SVC", isinstance(pipe.named_steps.get("svm"), SVC) and pipe.named_steps["svm"].kernel == "rbf", str(pipe.named_steps.get("svm")))
train, test = X.iloc[:450], X.iloc[450:]
pipe.fit(train, y.iloc[:450])
check("pipeline accepts raw missing and categorical rows", pipe.predict(test).shape == (150,), "")
scaled_train = pipe.named_steps["prep"].named_transformers_["num"].named_steps["scale"].transform(train[NUMERIC])
scaled_all = pipe.named_steps["prep"].named_transformers_["num"].named_steps["scale"].transform(X[NUMERIC])
check("scaler was fit on training rows only", abs(scaled_train[:, 0].mean()) < 1e-9 and abs(scaled_all[:, 0].mean()) > 1e-6, "")
