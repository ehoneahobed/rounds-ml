import os
import numpy as np
import pandas as pd

df = pd.read_csv(os.path.join(os.environ.get("ROUNDS_DATA", "/data"), "admissions.csv"), na_values=["not_drawn"])
X, y = hour6_frame(df.iloc[:360])
model = fit_calibrated_svm(X, y)
proba = model.predict_proba(X.iloc[:10])
check("calibrated SVM returns probabilities", proba.shape == (10, 2) and np.allclose(proba.sum(axis=1), 1), str(proba.shape))
check("calibrated SVM retains balanced base SVM", "balanced" in str(model), str(model)[:300])
threshold = threshold_for_sensitivity([1, 1, 1, 0], [0.9, 0.7, 0.4, 0.8], 2 / 3)
check("threshold is highest observed sensitivity cut using >=", threshold == 0.7, str(threshold))
check("threshold handles no positives", threshold_for_sensitivity([0, 0], [0.1, 0.9]) == 0.0, "")
