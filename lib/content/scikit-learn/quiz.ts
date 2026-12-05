import type { Question } from "@/lib/content/quiz";

export const PASS_MARK = 10;

export const questions: Question[] = [
  {
    id: "fitted-attribute",
    prompt: "You create `scaler = StandardScaler()` and immediately read `scaler.mean_`. What happens?",
    choices: [
      { id: "A", text: "It returns 0 for every column" },
      { id: "B", text: "It raises AttributeError: names ending in _ exist only after fit" },
      { id: "C", text: "It returns the mean of the last data it saw" },
      { id: "D", text: "It returns None" },
    ],
    correct: "B",
    explanation: "A trailing underscore marks something learned in fit. Before fit there is nothing to read.",
  },
  {
    id: "na-values",
    prompt: "After `pd.read_csv`, the lactate column has dtype object. The likeliest cause is:",
    choices: [
      { id: "A", text: "Lactate values are too large for float64" },
      { id: "B", text: "Some cells hold text such as not_drawn, so pandas kept the column as strings" },
      { id: "C", text: "The file has blank cells" },
      { id: "D", text: "pandas always reads lab values as text" },
    ],
    correct: "B",
    explanation: "Blank cells become NaN and keep the column numeric. Text does not. Pass na_values=[\"not_drawn\"].",
  },
  {
    id: "allow-list",
    prompt: "Why choose the model\u2019s columns by listing the ones to keep, instead of listing the ones to remove?",
    choices: [
      { id: "A", text: "Removing columns is slower in pandas" },
      { id: "B", text: "If a new column appears in next month\u2019s file, a remove list would let it into the model without anyone deciding it should" },
      { id: "C", text: "scikit-learn rejects DataFrames with dropped columns" },
      { id: "D", text: "It makes no difference" },
    ],
    correct: "B",
    explanation: "A keep list ignores anything new until a person adds it. A remove list keeps anything new without telling you, even a column that gives the answer away.",
  },
  {
    id: "stratify",
    prompt: "What does `stratify=y` do in train_test_split?",
    choices: [
      { id: "A", text: "Sorts the rows by label before splitting" },
      { id: "B", text: "Keeps the label proportions the same in the training and test sets" },
      { id: "C", text: "Puts all positives in the training set" },
      { id: "D", text: "Balances the classes to 50/50" },
    ],
    correct: "B",
    explanation: "Each side keeps the overall label rate. On export A the unstratified split gave 0.404 and 0.333; stratified gave 0.387 on both.",
  },
  {
    id: "time-split",
    prompt: "The hour-6 score will run on next month's admissions. Which test set is most honest?",
    choices: [
      { id: "A", text: "A random 25% of all admissions" },
      { id: "B", text: "The latest 25% of admissions, with the model trained on the earlier 75%" },
      { id: "C", text: "The training rows, scored again" },
      { id: "D", text: "The 25% of admissions with the most missing labs" },
    ],
    correct: "B",
    explanation: "Deployment runs forward in time, so test on later patients than the model learned from.",
  },
  {
    id: "scaler-leak",
    prompt: "You run `StandardScaler().fit_transform(X)` on all 600 rows, then split. What went wrong?",
    choices: [
      { id: "A", text: "Nothing: scaling has no parameters" },
      { id: "B", text: "The scaler's mean and std include the test rows, so the test set influenced training" },
      { id: "C", text: "StandardScaler cannot handle 600 rows" },
      { id: "D", text: "The labels were scaled too" },
    ],
    correct: "B",
    explanation: "Every learned quantity must come from training rows only. A Pipeline fit on X_train enforces that.",
  },
  {
    id: "handle-unknown",
    prompt: "At scoring time a patient arrives by helicopter, a category never seen in training. With `OneHotEncoder(handle_unknown=\"ignore\")` the encoder:",
    choices: [
      { id: "A", text: "Raises an error" },
      { id: "B", text: "Creates a new helicopter column" },
      { id: "C", text: "Outputs all zeros for the arrival-mode columns" },
      { id: "D", text: "Maps it to the most common arrival mode" },
    ],
    correct: "C",
    explanation: "The fitted encoder's columns are fixed. An unknown value matches none of them, so every arrival-mode column is 0.",
  },
  {
    id: "add-indicator",
    prompt: "Why use `SimpleImputer(strategy=\"median\", add_indicator=True)` for lactate?",
    choices: [
      { id: "A", text: "The indicator makes the median more accurate" },
      { id: "B", text: "Filling keeps the row usable; the indicator keeps the fact that no lactate was ordered, which itself carries information" },
      { id: "C", text: "Indicators are required by StandardScaler" },
      { id: "D", text: "It removes rows with missing lactate" },
    ],
    correct: "B",
    explanation: "Labs are ordered when clinicians worry. Whether a test was ordered is a signal the model should be able to use.",
  },
  {
    id: "cv-pipeline",
    prompt: "Why pass the whole pipeline, not just the model, to cross_val_score?",
    choices: [
      { id: "A", text: "cross_val_score only accepts pipelines" },
      { id: "B", text: "So the imputer, scaler, and encoder are refit inside each fold and never learn from that fold's held-out rows" },
      { id: "C", text: "It runs faster" },
      { id: "D", text: "So the test set can be used as a fold" },
    ],
    correct: "B",
    explanation: "Preprocessing once on all training rows leaks each fold's held-out rows into its own preprocessing.",
  },
  {
    id: "dummy",
    prompt: "A DummyClassifier scores accuracy 0.616 and ROC AUC 0.500 on the training folds. What do you conclude?",
    choices: [
      { id: "A", text: "Accuracy 0.616 is a good model" },
      { id: "B", text: "Predicting the majority already gives 0.616 accuracy, so accuracy alone cannot show whether a model learned anything; AUC 0.5 is no ranking skill" },
      { id: "C", text: "The data has no signal" },
      { id: "D", text: "The folds were not stratified" },
    ],
    correct: "B",
    explanation: "The baseline sets the floor. Real models here reach AUC of about 0.9, which shows the features carry signal.",
  },
  {
    id: "param-name",
    prompt: "Your pipeline has steps prep and model, and the model is a DecisionTreeClassifier. What key sets the tree's depth in GridSearchCV?",
    choices: [
      { id: "A", text: "max_depth" },
      { id: "B", text: "model.max_depth" },
      { id: "C", text: "model__max_depth" },
      { id: "D", text: "DecisionTreeClassifier__max_depth" },
    ],
    correct: "C",
    explanation: "Step name, two underscores, parameter name. pipe.get_params().keys() lists every valid key.",
  },
  {
    id: "best-score",
    prompt: "GridSearchCV reports best_score_ = 0.909 after trying 20 settings. Why is this likely a little optimistic?",
    choices: [
      { id: "A", text: "It was computed on the test set" },
      { id: "B", text: "It is the maximum of 20 noisy cross-validation scores on the same folds, so part of its lead is luck" },
      { id: "C", text: "ROC AUC is always overestimated" },
      { id: "D", text: "The winner was refit on all training rows" },
    ],
    correct: "B",
    explanation: "Selecting the best of many tries picks up favorable noise. The untouched test set gives the honest number.",
  },
  {
    id: "oof-threshold",
    prompt: "Where should the alarm threshold for 80% sensitivity be chosen?",
    choices: [
      { id: "A", text: "On the test set, so it matches deployment" },
      { id: "B", text: "On out-of-fold probabilities for the training rows" },
      { id: "C", text: "On in-sample training probabilities" },
      { id: "D", text: "Always at 0.5" },
    ],
    correct: "B",
    explanation: "Out-of-fold probabilities are realistic and keep the test set untouched. In-sample ones are overconfident: they put the cut at 0.504 instead of 0.455.",
  },
  {
    id: "save",
    prompt: "What belongs in the saved hand-off file for the hour-6 score?",
    choices: [
      { id: "A", text: "Only the trained model step" },
      { id: "B", text: "The fitted pipeline, the frozen threshold, and the feature list, loaded with the same scikit-learn version" },
      { id: "C", text: "The training CSV" },
      { id: "D", text: "The test-set metrics only" },
    ],
    correct: "B",
    explanation: "Without the preprocessing the model cannot read raw rows. Without the threshold it cannot raise an alarm.",
  },
];
