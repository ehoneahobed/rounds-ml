import os
import pandas as pd

df = pd.read_csv(os.path.join(os.environ.get("ROUNDS_DATA", "/data"), "admissions.csv"), na_values=["not_drawn"])
X, y = hour6_frame(df.iloc[:400])
model = fit_balanced_svm(X, y)
check("balanced SVM is fitted", hasattr(model, "classes_"), type(model).__name__)
check("SVM uses class_weight balanced", model.named_steps["svm"].class_weight == "balanced", str(model.named_steps["svm"].class_weight))
rates = sensitivity_specificity([1, 1, 0, 0], [1, 0, 1, 0])
check("reports sensitivity and specificity", rates == {"sensitivity": 0.5, "specificity": 0.5}, str(rates))
check("zero denominators are safe", sensitivity_specificity([1, 1], [1, 1])["specificity"] == 0.0, "")
