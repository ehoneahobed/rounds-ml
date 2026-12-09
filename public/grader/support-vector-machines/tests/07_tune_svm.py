import os
import pandas as pd
from sklearn.model_selection import GridSearchCV, StratifiedKFold

df = pd.read_csv(os.path.join(os.environ.get("ROUNDS_DATA", "/data"), "admissions.csv"), na_values=["not_drawn"])
X, y = hour6_frame(df.iloc[:360])
grid = svm_param_grid()
check("grid tunes C and gamma through the svm step", set(grid) == {"svm__C", "svm__gamma"}, str(grid))
check("grid has at least three values for each", all(len(values) >= 3 for values in grid.values()), str(grid))
search = tune_svm(X, y)
check("tune_svm returns a fitted GridSearchCV", isinstance(search, GridSearchCV) and hasattr(search, "best_estimator_"), type(search).__name__)
check("search scores ROC AUC", search.scoring == "roc_auc", str(search.scoring))
check("search uses seeded four-fold stratification", isinstance(search.cv, StratifiedKFold) and search.cv.n_splits == 4 and search.cv.shuffle and search.cv.random_state == 0, str(search.cv))
check("every grid combination ran", len(search.cv_results_["params"]) == len(grid["svm__C"]) * len(grid["svm__gamma"]), "")
