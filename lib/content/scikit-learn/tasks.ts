import { starters } from "@/lib/content/scikit-learn/starters";
import type { Task, TaskLevel } from "@/lib/content/types";

export const LEVEL_LABELS: Record<TaskLevel, string> = {
  0: "Level 0 · data in",
  1: "Level 1 · data preparation",
  2: "Level 2 · model selection and tuning",
  3: "Level 3 · prediction",
};

export const tasks: Task[] = [
  {
    slug: "load",
    file: "0-load_admissions.py",
    number: 0,
    level: 0,
    title: "Read the export",
    points: 6,
    minutes: 30,
    summary: "Load a messy CSV with pandas so missing labs are NaN and times are times, then cut X and y.",
    testFile: "00_load.py",
    needsCohorts: true,
    timeoutMs: 60000,
    starter: starters.load,
    blocks: [
      {
        type: "p",
        text: "scikit-learn does not read files. You load data with pandas, decide which columns are features, and hand the library a table `X` and a label `y`. Most bugs in a model are already in this step.",
      },
      {
        type: "h2",
        text: "Look before you load",
      },
      {
        type: "p",
        text: "The export writes `not_drawn` when nobody ordered a lactate. Read it naively and pandas sees text in a number column, so the whole column becomes `object` and every model call later fails or, worse, treats lactate as a category.",
      },
      {
        type: "terminal",
        text: ">>> raw = pd.read_csv(\"/data/admissions.csv\")\n>>> raw[[\"admission_time\", \"lactate\", \"wbc\"]].dtypes\nadmission_time     object\nlactate            object\nwbc               float64\n>>> raw.loc[1, \"lactate\"]\n'not_drawn'",
      },
      {
        type: "p",
        text: "`read_csv` takes `na_values` for exactly this, and `parse_dates` to turn the timestamp text into a real datetime. Blank cells are already NaN by default.",
      },
      {
        type: "h2",
        text: "What to write",
      },
      {
        type: "ul",
        items: [
          "`load_admissions(path)`: every row and column, `lactate` as float with NaN where it said `not_drawn`, `admission_time` as `datetime64`.",
          "`feature_frame(df)`: `(X, y)`. `X` is a copy of the `FEATURES` columns in that order. `y` is `deteriorated` as int. Identifiers, the timestamp, and the end-of-stay columns stay out of `X`.",
        ],
      },
      {
        type: "terminal",
        text: ">>> df = load_admissions(\"/data/admissions.csv\")\n>>> df[FEATURES].isna().sum()[lambda s: s > 0]\nlactate    139\nwbc         32\nsex         11\n>>> X, y = feature_frame(df)\n>>> X.shape, y.mean().round(3)\n((600, 13), 0.387)",
      },
      {
        type: "callout",
        tone: "note",
        title: "Auto review",
        text: "The checker reads the raw file itself to count the `not_drawn` cells, then runs your loader on export A and on export B, which you do not see. The constants at the top of the starter are given. Later tasks use them.",
      },
    ],
  },
  {
    slug: "split",
    file: "1-split.py",
    number: 1,
    level: 0,
    title: "Hold out the test set",
    points: 6,
    minutes: 30,
    summary: "A stratified random split with train_test_split, and a split in time for the hour-6 score.",
    testFile: "01_split.py",
    needsCohorts: true,
    timeoutMs: 60000,
    starter: starters.split,
    blocks: [
      {
        type: "p",
        text: "The test set is the patients you pretend you have not met. Everything you fit, scale, tune, or threshold uses the training side only. You look at the test side once, at the end.",
      },
      {
        type: "h2",
        text: "Random, but stratified",
      },
      {
        type: "p",
        text: "`train_test_split` shuffles and cuts. With `stratify=y` both halves keep the label rate. Without it, chance can hand one side noticeably more positives:",
      },
      {
        type: "terminal",
        text: ">>> # no stratify: train 0.404 positive, test 0.333 positive\n>>> X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)\n>>> y_tr.mean().round(3), y_te.mean().round(3)\n(0.387, 0.387)",
      },
      {
        type: "h2",
        text: "In time, for this project",
      },
      {
        type: "p",
        text: "A score is deployed forward in time, so the honest test is later admissions. Sort by `admission_time`, keep the earliest 75% for training and the latest 25% for testing. On export A that is 2023-01-01 to 2023-12-03 for training and 2023-12-04 to 2024-03-25 for testing.",
      },
      {
        type: "h2",
        text: "What to write",
      },
      {
        type: "ul",
        items: [
          "`random_split(X, y, test_size=0.25, seed=0)`: `train_test_split` with `stratify=y` and `random_state=seed`.",
          "`temporal_split(df, test_fraction=0.25)`: sort a copy by `admission_time`, then `patient_id`. `n_test = round(len(df) * test_fraction)`. Return `(train, test)` with the original index labels kept. A fraction outside `(0, 1)` raises `ValueError`.",
        ],
      },
      {
        type: "callout",
        tone: "note",
        title: "Auto review",
        text: "The checker shuffles the export before calling `temporal_split`, so a function that trusts the file order fails. It also relabels the index to catch a `reset_index`.",
      },
    ],
  },
  {
    slug: "preprocessor",
    file: "2-preprocessor.py",
    number: 2,
    level: 1,
    title: "Make every column a number",
    points: 8,
    minutes: 45,
    summary: "One ColumnTransformer: impute, flag, scale the numbers; impute and one-hot the categories.",
    testFile: "02_preprocessor.py",
    needsCohorts: true,
    timeoutMs: 60000,
    starter: starters.preprocessor,
    blocks: [
      {
        type: "p",
        text: "Models want a matrix of numbers with no gaps. The export has NaN lactates, blank sex fields, and text in `arrival_mode`. Each problem has a transformer, and `ColumnTransformer` sends each group of columns to its own recipe.",
      },
      {
        type: "table",
        caption: "The recipe this module uses. Every tool learns something from the training rows when you call fit, then applies it when you call transform.",
        headers: ["Columns", "Tool and setting", "Learns from training rows", "Why"],
        rows: [
          ["numbers", "`SimpleImputer`, median, with a flag", "each column’s middle value", "fills blank cells; the extra flag column remembers that the lab was not ordered"],
          ["numbers", "`StandardScaler`", "each column’s average and spread", "puts age (years) and lactate (mmol/L) on the same scale"],
          ["categories", "`SimpleImputer`, most frequent", "each column’s commonest value", "fills a blank sex field"],
          ["categories", "`OneHotEncoder`, ignore unknown", "which categories exist", "one 0/1 column per category; a category never seen before becomes all zeros"],
        ],
      },
      {
        type: "code",
        code: `numeric = Pipeline([
    ("impute", SimpleImputer(strategy="median", add_indicator=True)),
    ("scale", StandardScaler()),
])
pre = ColumnTransformer([
    ("num", numeric, NUMERIC),
    ("cat", categorical, CATEGORICAL),
])`,
        caption: "A Pipeline inside a ColumnTransformer: two steps for the numeric columns, two for the categorical ones.",
      },
      {
        type: "terminal",
        text: ">>> pre = build_preprocessor().fit(X_train)\n>>> pre.transform(X_train).shape\n(450, 18)\n>>> list(pre.get_feature_names_out())[-7:]\n['num__missingindicator_lactate', 'num__missingindicator_wbc', 'cat__sex_F', 'cat__sex_M',\n 'cat__arrival_mode_ambulance', 'cat__arrival_mode_transfer', 'cat__arrival_mode_walk_in']",
      },
      {
        type: "h2",
        text: "What to write",
      },
      {
        type: "p",
        text: "`build_preprocessor()` returns the unfitted `ColumnTransformer` above, with parts named `num` and `cat` in that order. The names matter: they prefix every output column, and later you address parameters through them.",
      },
      {
        type: "callout",
        tone: "note",
        title: "Auto review",
        text: "Fit on the 450 earliest admissions, then: 18 named columns, no NaN, scaled columns with mean 0 on the training rows, a missing lactate filled with the training median and flagged, a `helicopter` arrival scored as all zeros, and the full 22-column export accepted with the extras dropped.",
      },
    ],
  },
  {
    slug: "pipeline",
    file: "3-pipeline.py",
    number: 3,
    level: 1,
    title: "Fit on the past only",
    points: 8,
    minutes: 40,
    summary: "Join preprocessing and model in one Pipeline, so nothing learns from the test rows.",
    testFile: "03_pipeline.py",
    needsCohorts: true,
    timeoutMs: 60000,
    starter: starters.pipeline,
    blocks: [
      {
        type: "p",
        text: "The classic scikit-learn leak is one innocent line: `StandardScaler().fit_transform(X)` before the split. The scaler's mean now includes the test patients. On this export the training-only mean age is 59.24 and the all-rows mean is 58.84. Small here, but a test score should never depend on the test rows.",
      },
      {
        type: "p",
        text: "A `Pipeline` removes the choice. `pipe.fit(X_train, y_train)` fits every step on training rows. `pipe.predict_proba(X_test)` only transforms. Cross-validation and grid search refit the whole pipeline inside each fold, so the leak cannot come back later.",
      },
      {
        type: "code",
        code: `pipe = Pipeline([("prep", build_preprocessor()), ("model", clone(model))])
pipe.fit(X_train, y_train)
pipe.predict_proba(X_test)[:, 1]    # raw DataFrame in, NaN and text included`,
      },
      {
        type: "p",
        text: "`clone(model)` copies the settings without any fitted state. Without it, fitting the pipeline also fits the estimator object your caller is still holding, and the next experiment silently starts from it.",
      },
      {
        type: "h2",
        text: "What to write",
      },
      {
        type: "ul",
        items: [
          "`build_pipeline(model)`: steps `prep` and `model`, the model cloned.",
          "`fit_on_past(df, model, test_fraction=0.25)`: `temporal_split`, `feature_frame` on each side, fit on the training side. Return `(pipeline, X_test, y_test)`.",
        ],
      },
      {
        type: "callout",
        tone: "note",
        title: "Auto review",
        text: "The checker reads the fitted scaler through the pipeline: scaled age must average 0 on the training rows and not on all rows. It also checks that your argument stayed unfitted, and that logistic regression in your pipeline reaches AUC above 0.80 on the later patients.",
      },
    ],
  },
  {
    slug: "compare",
    file: "4-compare_models.py",
    number: 4,
    level: 2,
    title: "Pick a model family",
    points: 8,
    minutes: 45,
    summary: "A baseline and three families, compared by cross-validated ROC AUC on the training side.",
    testFile: "04_compare.py",
    needsCohorts: true,
    timeoutMs: 90000,
    starter: starters.compare,
    blocks: [
      {
        type: "p",
        text: "Every scikit-learn classifier has the same `fit` and `predict_proba`, so trying another family is changing one line. Score each one the same way: 5-fold cross-validation on the training rows, with the whole pipeline refit in every fold. The test set stays closed.",
      },
      {
        type: "p",
        text: "Always include a baseline. `DummyClassifier(strategy=\"prior\")` ignores the features and predicts the training prevalence. Its accuracy here is 0.616, which sounds respectable until you see its AUC: 0.500. Any real model must beat it clearly.",
      },
      {
        type: "terminal",
        text: ">>> cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)\n>>> compare_models(X_train, y_train, cv).round(3)\n          mean_auc  std_auc\nforest       0.919    0.017\ntree         0.907    0.030\nlogistic     0.905    0.016\nbaseline     0.500    0.000",
      },
      {
        type: "p",
        text: "Read the std before you crown a winner. Forest, tree, and logistic are within one standard deviation of each other. When the scores tie, the simpler and more readable model is often the better hand-off.",
      },
      {
        type: "h2",
        text: "What to write",
      },
      {
        type: "ul",
        items: [
          "`candidate_models()`: unfitted estimators under `baseline`, `logistic`, `tree`, `forest`. Set `random_state` where there is one, and `max_iter=1000` for logistic regression.",
          "`compare_models(X, y, cv)`: `cross_val_score(build_pipeline(model), X, y, cv=cv, scoring=\"roc_auc\")` per candidate. A DataFrame indexed by name, columns `mean_auc` and `std_auc`, best first.",
          "`best_model_name(results)`: the name with the highest `mean_auc`.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "Auto review",
        text: "The checker recomputes logistic and tree with your `build_pipeline` on the same folds. Preprocessing the whole training set once and cross-validating only the model gives different numbers, and fails.",
      },
    ],
  },
  {
    slug: "tune",
    file: "5-tune.py",
    number: 5,
    level: 2,
    title: "Tune without peeking",
    points: 8,
    minutes: 45,
    summary: "GridSearchCV over pipeline parameters, then read cv_results_ like a report.",
    testFile: "05_tune.py",
    needsCohorts: true,
    timeoutMs: 90000,
    starter: starters.tune,
    blocks: [
      {
        type: "p",
        text: "Hyperparameters are the settings you choose before `fit`: tree depth, leaf size, regularization strength. `GridSearchCV` tries every combination with cross-validation on the training rows, keeps the best, and refits it on all of them.",
      },
      {
        type: "p",
        text: "Inside a pipeline, a parameter is addressed as `<step>__<param>`, with two underscores. The tree's depth is `model__max_depth`. The numeric imputer's strategy is `prep__num__impute__strategy`. `pipe.get_params().keys()` lists them all.",
      },
      {
        type: "code",
        code: `search = GridSearchCV(
    build_pipeline(DecisionTreeClassifier(random_state=0)),
    {"model__max_depth": [2, 3, 4, 5, 6], "model__min_samples_leaf": [5, 10, 20, 40]},
    scoring="roc_auc",
    cv=cv,
).fit(X_train, y_train)`,
        caption: "20 combinations × 5 folds = 100 fits, plus one refit of the winner.",
      },
      {
        type: "terminal",
        text: ">>> search.best_params_, round(search.best_score_, 3)\n({'model__max_depth': 4, 'model__min_samples_leaf': 40}, 0.909)\n>>> top_configs(search, 3).round(3)\n                                                   params  mean_test_score  std_test_score  rank_test_score\n0  {'model__max_depth': 4, 'model__min_samples_leaf': 40}            0.909           0.016                1\n1  {'model__max_depth': 5, 'model__min_samples_leaf': 40}            0.909           0.017                2\n2  {'model__max_depth': 6, 'model__min_samples_leaf': 40}            0.909           0.017                2",
      },
      {
        type: "p",
        text: "The winner sits at the edge of the grid (leaf size 40, the largest value tried). That is a signal to widen the grid in that direction, not to stop. `best_score_` is also optimistic: it is the best of 20 tries on the same folds. The later patients are where you find out.",
      },
      {
        type: "h2",
        text: "What to write",
      },
      {
        type: "ul",
        items: [
          "`param_grid()`: at least two tree hyperparameters, at least three values each, keys in pipeline form.",
          "`tune(X, y, cv)`: a fitted `GridSearchCV` over `build_pipeline(DecisionTreeClassifier(random_state=0))` with `scoring=\"roc_auc\"`.",
          "`top_configs(search, k=5)`: the `k` best rows of `cv_results_` with `params`, `mean_test_score`, `std_test_score`, `rank_test_score`, best first, index from 0.",
        ],
      },
    ],
  },
  {
    slug: "threshold",
    file: "6-threshold.py",
    number: 6,
    level: 3,
    title: "From probability to alarm",
    points: 8,
    minutes: 40,
    summary: "Out-of-fold probabilities, a threshold chosen for sensitivity, and the metrics a ward reads.",
    testFile: "06_threshold.py",
    needsCohorts: true,
    timeoutMs: 60000,
    starter: starters.threshold,
    blocks: [
      {
        type: "p",
        text: "`predict` answers yes or no at a fixed cut of 0.5. A ward does not get to pick 0.5 by default. It picks a sensitivity (\"catch 80% of the patients who deteriorate\") and accepts the false alarms that cost. So you work with `predict_proba` and choose the cut yourself.",
      },
      {
        type: "p",
        text: "Choose it on probabilities the model did not fit. `cross_val_predict(..., method=\"predict_proba\")` gives every training row a prediction from a fold that held it out. In-sample probabilities are overconfident. Here they put the 80% cut at 0.504, while the out-of-fold cut is 0.455.",
      },
      {
        type: "terminal",
        text: ">>> oof = out_of_fold_proba(pipe, X_train, y_train, cv)\n>>> t = threshold_for_sensitivity(y_train, oof, 0.80)\n>>> round(t, 3)\n0.455\n>>> p = pipe.fit(X_train, y_train).predict_proba(X_test)[:, 1]\n>>> {k: round(v, 3) for k, v in alarm_metrics(y_test, p, t).items()}\n{'sensitivity': 0.797, 'specificity': 0.879, 'ppv': 0.81, 'npv': 0.87, 'auc': 0.907, 'brier': 0.12}",
      },
      {
        type: "p",
        text: "At the default 0.5, the same model catches 0.763 of the later deteriorations. The threshold is a clinical decision you write down, not a library default.",
      },
      {
        type: "h2",
        text: "What to write",
      },
      {
        type: "ul",
        items: [
          "`out_of_fold_proba(pipe, X, y, cv)`: the class-1 column of `cross_val_predict` with `method=\"predict_proba\"`.",
          "`threshold_for_sensitivity(y_true, proba, target=0.80)`: walk the distinct probabilities from high to low and return the first `t` where `proba >= t` reaches the target sensitivity. None reaches it, or no positives: `0.0`.",
          "`alarm_metrics(y_true, proba, threshold)`: sensitivity, specificity, PPV, NPV from `confusion_matrix(..., labels=[0, 1])`; `auc` from `roc_auc_score`; `brier` from `brier_score_loss`. A zero denominator gives 0.0.",
        ],
      },
      {
        type: "reveal",
        title: "Compute it first",
        prompt: "Labels `[1, 1, 0, 0]`, probabilities `[0.9, 0.6, 0.6, 0.2]`, target sensitivity 1.0. What threshold comes back, and what is the specificity there?",
        answer: "0.6. At 0.9 you catch one of two positives. At 0.6 you catch both, and the negative at 0.6 also alarms, so specificity is 1/2.",
      },
    ],
  },
  {
    slug: "ship",
    file: "7-ship.py",
    number: 7,
    level: 3,
    title: "Ship the hour-6 score",
    points: 10,
    minutes: 60,
    summary: "Train, freeze the threshold, save with joblib, and score new admissions that do not look like the training file.",
    testFile: "07_ship.py",
    needsCohorts: true,
    timeoutMs: 120000,
    starter: starters.ship,
    blocks: [
      {
        type: "p",
        text: "This is the whole workflow in one function, using the pieces you already wrote: load, split in time, cut X and y, build a pipeline, choose the threshold out of fold, refit, and hand over a bundle that another program can load and use.",
      },
      {
        type: "ol",
        items: [
          "`load_admissions`, then `temporal_split(df, 0.25)`. Use only the training side from here on.",
          "Pick a model. Your comparison and tuning tasks are the evidence. Any scikit-learn classifier inside `build_pipeline` is allowed.",
          "`out_of_fold_proba` with `StratifiedKFold(5, shuffle=True, random_state=0)`, then `threshold_for_sensitivity(..., 0.80)`.",
          "Fit the pipeline on all training rows. Return `{\"model\": pipe, \"threshold\": t, \"features\": FEATURES}`.",
        ],
      },
      {
        type: "p",
        text: "`predict_new(bundle, rows)` is what runs on the ward. The rows come from another system: columns in a different order, the outcome columns still attached, an arrival mode the model never saw. Select `rows[bundle[\"features\"]]` and let the pipeline handle the rest.",
      },
      {
        type: "terminal",
        text: ">>> predict_new(bundle, test.head(4)).round(3)\n     probability  alarm\n450        0.034  False\n451        0.186  False\n452        0.188  False\n453        0.843   True",
      },
      {
        type: "p",
        text: "`joblib.dump(bundle, path)` saves the fitted pipeline and the threshold together. Load it with the same scikit-learn version: a pickle is not a portable file format.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "The bar",
        text: "On the latest 150 admissions of export A and of export B (not shown): sensitivity at least 0.70 and specificity at least 0.60. The training target stays 0.80. The gap allows for the next patients not being the last ones. The checker also feeds `predict_new` shuffled columns, an unseen `helicopter` arrival, and blanks, then round-trips your bundle through joblib.",
      },
    ],
  },
];

export function taskBySlug(slug: string): Task | undefined {
  return tasks.find((task) => task.slug === slug);
}

/** Tasks before `slug`, in module order. Their saved drafts are prepended at check time. */
export function earlierTasks(slug: string): Task[] {
  const index = tasks.findIndex((task) => task.slug === slug);
  if (index < 0) return [];
  return tasks.slice(0, index);
}

export const TOTAL_POINTS = tasks.reduce((sum, task) => sum + task.points, 0);
