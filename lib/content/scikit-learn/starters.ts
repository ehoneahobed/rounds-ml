/** Starter files for the scikit-learn tasks. Each states its contract and fails until filled in. */

export const starters = {
  load: `import pandas as pd

# The data dictionary, written down once. Later tasks use these names.
TARGET = "deteriorated"
NUMERIC = [
    "age", "hr", "sbp", "rr", "temp", "spo2",
    "lactate", "creatinine", "wbc", "diabetes", "heart_failure",
]
CATEGORICAL = ["sex", "arrival_mode"]
FEATURES = NUMERIC + CATEGORICAL


def load_admissions(path):
    """Read the hospital export into a DataFrame.

    - The text "not_drawn" means the lab was never ordered: it must become NaN.
    - admission_time must be a datetime, not a string.
    - Keep every row and every column.
    """
    raise NotImplementedError


def feature_frame(df):
    """Return (X, y).

    X: a copy of the FEATURES columns, in FEATURES order.
    y: the TARGET column as int.
    Do not change df.
    """
    raise NotImplementedError
`,
  split: `from sklearn.model_selection import train_test_split


def random_split(X, y, test_size=0.25, seed=0):
    """Stratified random split. Return X_train, X_test, y_train, y_test.

    Same seed, same split. Both halves keep the prevalence of y.
    """
    raise NotImplementedError


def temporal_split(df, test_fraction=0.25):
    """Return (train, test) where test is the latest admissions.

    - Sort by admission_time, then patient_id. Do not reorder the caller's df.
    - n_test = round(len(df) * test_fraction); train is everything before it.
    - Keep the original index labels (no reset_index).
    - test_fraction outside (0, 1) raises ValueError.
    """
    raise NotImplementedError
`,
  preprocessor: `from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


def build_preprocessor():
    """An unfitted ColumnTransformer with two named parts.

    "num", on NUMERIC: SimpleImputer(strategy="median", add_indicator=True),
                       then StandardScaler().
    "cat", on CATEGORICAL: SimpleImputer(strategy="most_frequent"),
                           then OneHotEncoder(handle_unknown="ignore").
    Columns not listed are dropped.
    """
    raise NotImplementedError
`,
  pipeline: `from sklearn.base import clone
from sklearn.pipeline import Pipeline


def build_pipeline(model):
    """Pipeline with steps "prep" (build_preprocessor()) and "model" (a clone of model)."""
    raise NotImplementedError


def fit_on_past(df, model, test_fraction=0.25):
    """Split df in time, fit build_pipeline(model) on the earlier rows only.

    Return (fitted_pipeline, X_test, y_test). The test rows are not used to fit anything.
    """
    raise NotImplementedError
`,
  compare: `import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier


def candidate_models():
    """Unfitted estimators keyed by name: "baseline", "logistic", "tree", "forest".

    The baseline is a DummyClassifier. Pick sensible settings for the others
    and set random_state where the model has one.
    """
    raise NotImplementedError


def compare_models(X, y, cv):
    """Cross-validated ROC AUC for every candidate, each inside build_pipeline.

    Return a DataFrame indexed by name with columns mean_auc and std_auc,
    sorted best first.
    """
    raise NotImplementedError


def best_model_name(results):
    """The index label of the row with the highest mean_auc."""
    raise NotImplementedError
`,
  tune: `import pandas as pd
from sklearn.model_selection import GridSearchCV
from sklearn.tree import DecisionTreeClassifier


def param_grid():
    """Grid for a DecisionTreeClassifier inside build_pipeline.

    Keys are pipeline parameter names. At least two hyperparameters,
    at least three values each.
    """
    raise NotImplementedError


def tune(X, y, cv):
    """Fit and return a GridSearchCV over build_pipeline(DecisionTreeClassifier(random_state=0)).

    Use param_grid(), scoring="roc_auc", and the cv you are given.
    """
    raise NotImplementedError


def top_configs(search, k=5):
    """The k best rows of search.cv_results_ as a DataFrame.

    Columns: params, mean_test_score, std_test_score, rank_test_score.
    Best first, index 0..k-1.
    """
    raise NotImplementedError
`,
  threshold: `import numpy as np
from sklearn.metrics import brier_score_loss, confusion_matrix, roc_auc_score
from sklearn.model_selection import cross_val_predict


def out_of_fold_proba(pipe, X, y, cv):
    """Class-1 probability for every row of X, each from a model that did not train on it."""
    raise NotImplementedError


def threshold_for_sensitivity(y_true, proba, target=0.80):
    """The highest observed probability t such that alarming on proba >= t
    catches at least target of the positives. Return a float.

    If no threshold reaches the target, or there are no positives, return 0.0.
    """
    raise NotImplementedError


def alarm_metrics(y_true, proba, threshold):
    """Dict with sensitivity, specificity, ppv, npv (at proba >= threshold),
    plus auc and brier (from the probabilities). A rate with a zero
    denominator is 0.0. Values are floats.
    """
    raise NotImplementedError
`,
  ship: `import joblib
import pandas as pd
from sklearn.model_selection import StratifiedKFold


def train_hour6(path):
    """Train the hour-6 score on the earlier 75% of the export at path.

    Return {"model": fitted pipeline, "threshold": float, "features": list of columns}.
    Choose the threshold from out-of-fold training probabilities at
    sensitivity 0.80. Do not look at the later 25%.
    """
    raise NotImplementedError


def predict_new(bundle, rows):
    """Score a DataFrame of new admissions.

    Return a DataFrame on rows.index with columns "probability" and "alarm"
    (probability >= threshold). rows may have extra columns, in any order.
    """
    raise NotImplementedError


def save_bundle(bundle, path):
    raise NotImplementedError


def load_bundle(path):
    raise NotImplementedError
`,
};
