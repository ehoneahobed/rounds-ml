import type { Concept } from "@/lib/content/types";

/**
 * scikit-learn concepts, following the roadmap: the estimator API, then data loading,
 * train-test data, data preparation, model selection, tuning, and prediction.
 * Every number printed here came from running the module's answer key on export A.
 */
export const concepts: Concept[] = [
  {
    slug: "estimator-api",
    number: "01",
    title: "What scikit-learn is, and the four steps it always uses",
    minutes: 25,
    summary: "A plain-language start: what a model is, what it means for one to learn, and the four commands every model in scikit-learn understands.",
    blocks: [
      {
        type: "p",
        text: "**Machine learning** means teaching a computer to make a good guess by showing it examples, instead of writing the rules yourself. A spam filter learns from thousands of emails that people already marked as spam or not spam. A house-price estimate learns from homes that have already sold. In each case, the computer finds a pattern in past examples and uses it on new ones.",
      },
      {
        type: "p",
        text: "**scikit-learn** (said “sy-kit learn”, and written `sklearn` in Python code) is a free **library** for the Python programming language. A library is a collection of ready-made code you can use instead of writing it yourself. scikit-learn contains dozens of machine-learning methods, which it calls **models**. It works on any table of data: emails, sales, sensor readings, survey answers. It knows nothing about any particular subject. You do not need to know how a model works inside to use it well; the later modules open each one up.",
      },
      {
        type: "callout",
        tone: "note",
        title: "About the example data in this module",
        text: "To have something concrete to practise on, this module uses one made-up dataset throughout: hospital admissions, where the question is whether a patient gets worse during their stay. It is only an example. Nothing in scikit-learn is about hospitals or patients, and the same code works on emails or house prices. Wherever the patients appear, they are labelled as **our example**.",
      },
      {
        type: "h2",
        text: "The idea, in everyday terms",
      },
      {
        type: "p",
        text: "Think of a student learning from flashcards. The front of each card describes one thing, such as an email: who sent it, which words it uses, how many links it has. The back gives the answer: spam or not spam. The student studies a stack of cards until they spot the pattern. Then you hand them new cards, front only, and ask for their answer. A good student also tells you how sure they are.",
      },
      {
        type: "p",
        text: "A scikit-learn model does exactly those things, whatever the data is about, and each one is a command:",
      },
      {
        type: "table",
        headers: ["Step", "What you type", "What it does, for any data", "In our example"],
        rows: [
          ["Choose", "`model = LogisticRegression()`", "Pick which kind of model to use. Nothing has been learned yet.", "—"],
          ["Learn", "`model.fit(X_train, y_train)`", "Give the model examples with known answers. It studies them and finds a pattern. **fit** means “learn from”.", "past patients, and whether each one got worse"],
          ["Answer", "`model.predict(X_new)`", "Ask for an answer for each new example it has never seen.", "1 means “will get worse”, 0 means “will not”"],
          ["How sure?", "`model.predict_proba(X_new)`", "Ask how likely each answer is, as a number from 0 to 1.", "0.84 means “84% likely to get worse”"],
        ],
      },
      {
        type: "code",
        code: `from sklearn.linear_model import LogisticRegression

# 1. Choose a model
model = LogisticRegression()

# 2. Learn from examples that already have answers
model.fit(X_train, y_train)

# 3. An answer for each new example, for example [0, 0, 1, ...]
model.predict(X_new)

# 4. How likely the answer 1 is for each new example, for example [0.03, 0.19, 0.84, ...]
model.predict_proba(X_new)[:, 1]`,
        caption: "Lines starting with # are comments: notes for people that Python ignores. This code is the same whether the rows are emails, houses, or patients.",
      },
      {
        type: "p",
        text: "Every model in scikit-learn understands these same commands. To try a different kind of model, you change only the first line, for example to `DecisionTreeClassifier()`. Everything after it stays the same. That is the main reason people use the library.",
      },
      {
        type: "p",
        text: "You will meet one more command on page 04: `transform`. Some tools in scikit-learn do not make predictions at all. They tidy the data, for example by filling in a blank cell. Those tools also learn with `fit`, and then apply the tidying with `transform`.",
      },
      {
        type: "reveal",
        title: "Check yourself",
        prompt: "A model has already learned from 5,000 emails marked spam or not spam. A new email arrives and you want to know how likely it is to be spam. Which command do you use?",
        answer: "`model.predict_proba(...)`. It gives a likelihood between 0 and 1. `predict` would only give spam or not spam, and `fit` is for learning, not for answering. The same command answers the patient question in our example.",
      },
      {
        type: "h2",
        text: "Words you will see",
      },
      {
        type: "p",
        text: "You do not need to memorize these. Come back to this list whenever a word on a later page is unfamiliar. The middle column is the general meaning. The last column shows what the word refers to in our example data.",
      },
      {
        type: "table",
        headers: ["Word", "What it means", "In our example"],
        rows: [
          ["**model**", "A method that learns a pattern from examples and then makes guesses about new ones.", "`LogisticRegression`, `DecisionTreeClassifier`"],
          ["**row**", "One example in the table: one email, one house, one customer.", "one patient’s hospital stay"],
          ["**feature**", "One piece of information about each example: one column of the table.", "age, heart rate, lactate (a blood test)"],
          ["**X**", "The usual name for the table of features: one row per example, one column per feature. It is a capital letter because it is a whole table.", "600 rows × 13 columns"],
          ["**label (y)**", "The answer you want the model to learn to predict, one per row. It is lowercase because it is a single column.", "`deteriorated`: 1 if the patient got worse, 0 if not"],
          ["**training data**", "The examples the model learns from (the flashcards it studies).", "the earlier 450 rows"],
          ["**test data**", "Examples kept aside and used only at the end, to check how well the model does on examples it never studied (the exam).", "the latest 150 rows"],
          ["**fit**", "The command that makes a model learn from training data.", "`model.fit(X_train, y_train)`"],
          ["**predict**", "The command that asks a trained model for answers.", "`model.predict(X_test)`"],
          ["**probability**", "How likely something is, from 0 (it will not happen) to 1 (it certainly will).", "0.84 means 84% likely to get worse"],
          ["**setting (hyperparameter)**", "An option you choose before learning starts. The model does not learn it; you pick it. “Hyperparameter” is the technical name.", "`max_depth=4`: how many questions a decision tree may ask in a row"],
          ["**estimator**", "scikit-learn’s word for any of its tools that can `fit`: the models, and the data-tidying tools too.", "`LogisticRegression()`, `SimpleImputer()`"],
          ["**transformer**", "A tool that changes the data instead of predicting, for example by filling blank cells.", "`SimpleImputer`, `StandardScaler`"],
        ],
      },
      {
        type: "h2",
        text: "How to tell whether something has learned",
      },
      {
        type: "p",
        text: "After `fit`, a scikit-learn tool stores what it learned in values whose names end with an underscore, such as `model.coef_` or `scaler.mean_`. Before `fit`, those values do not exist, and asking for one gives an error. This makes a useful check. If a tool already has them, it has already learned from some data, and you should know exactly which data. Learning from the wrong data is the most common mistake in this whole subject, and later pages show how to avoid it.",
      },
      {
        type: "h2",
        text: "Settings you can read and copy",
      },
      {
        type: "code",
        code: `>>> tree = DecisionTreeClassifier(max_depth=4)
>>> tree.get_params()["max_depth"]
4
>>> from sklearn.base import clone
>>> fresh = clone(tree)`,
        caption: "Lines starting with >>> are what you type; the line under one is what Python prints back. The first line creates a tree with one setting chosen, the second reads it back, and the last makes a fresh copy.",
      },
      {
        type: "p",
        text: "`clone` makes a fresh copy with the same settings but nothing learned: a new student with the same study habits. scikit-learn uses this behind the scenes when it tests a model several times, so each test starts from a blank slate.",
      },
      {
        type: "h2",
        text: "The practice project",
      },
      {
        type: "p",
        text: "The steps of the scikit-learn workflow are the same for any dataset. To practise them, the tasks in this module build one small project on our example data: an **early-warning score**. Six hours after a (made-up) patient arrives in hospital, it estimates whether they will get worse later in their stay. It uses only what is already known at that point, such as age, heart rate, blood pressure, and the first blood tests. The file is invented, but it is as messy as real exports usually are, which is good practice.",
      },
      {
        type: "p",
        text: "Each page that follows is one step of the roadmap. It explains the step in general, shows it on our example data, and ends in a short coding task:",
      },
      {
        type: "ol",
        items: [
          "**Data loading**: read a data file and choose the columns the model may use.",
          "**Train-test data**: set some rows aside so you can test the model fairly.",
          "**Data preparation**: turn every column into clean numbers the model can read.",
          "**Evaluation**: measure how good a model is, and understand what each score means.",
          "**Model selection**: try several kinds of model and compare them fairly.",
          "**Tuning**: adjust a model’s settings to get the best from it.",
          "**Prediction**: turn the model’s output into a decision, and save the model for later use.",
        ],
      },
      {
        type: "callout",
        tone: "note",
        title: "No maths needed yet",
        text: "This module treats each model as a black box: you learn to use it and to test it honestly. The modules after it open the boxes and build logistic regression, decision trees, and random forests from scratch.",
      },
    ],
  },
  {
    slug: "data-loading",
    number: "02",
    title: "Data loading",
    minutes: 25,
    summary: "Read a data file into Python, check that every column came in as the right kind of value, and decide which columns the model may use.",
    blocks: [
      {
        type: "p",
        text: "scikit-learn does not read files itself. You read the file with **pandas**, Python\u2019s library for working with tables, choose the columns the model should learn from, and hand scikit-learn two things: the features **X** and the label **y**. Most problems with a model start in this step, so it pays to go slowly.",
      },
      {
        type: "h2",
        text: "Read the file, then check what pandas made of it",
      },
      {
        type: "p",
        text: "Data often comes as a **CSV file**: a plain-text table with a comma between values and one row per line. `pd.read_csv` turns it into a pandas table, called a **DataFrame**. Here it is on our example file:",
      },
      {
        type: "terminal",
        text: ">>> raw = pd.read_csv(\"admissions.csv\")\n>>> raw.shape\n(600, 22)\n>>> raw[[\"patient_id\", \"arrival_mode\", \"sex\", \"lactate\", \"wbc\", \"deteriorated\"]].head(3)\n  patient_id arrival_mode sex    lactate      wbc  deteriorated\n0      p0000      walk_in   F     0.8112  10.1965             1\n1      p0001      walk_in   M  not_drawn   7.0335             0\n2      p0002     transfer   M     1.7121  18.1075             1\n>>> raw[\"lactate\"].dtype\ndtype('O')",
      },
      {
        type: "p",
        text: "`shape` says the table has 600 rows and 22 columns. `head(3)` shows the first three rows. The last line asks what **type** of value the `lactate` column holds, called its **dtype**. Numbers show up as `float64` or `int64`. The `O` here stands for \u201cobject\u201d, which in practice means text.",
      },
      {
        type: "p",
        text: "Lactate is a blood test result, so it should be a number. The problem is row 1: when the test was not done, the file says `not_drawn`. A single word in a column of numbers is enough for pandas to treat the whole column as text, and a model cannot learn from text that looks like numbers. So after loading any file, check the types with `df.dtypes` or `df.info()`.",
      },
      {
        type: "p",
        text: "You can fix this while reading the file:",
      },
      {
        type: "code",
        code: `df = pd.read_csv(
    "admissions.csv",
    na_values=["not_drawn"],          # treat the word not_drawn as a blank cell
    parse_dates=["admission_time"],   # read this column as dates and times, not text
)

# Count the blank cells in each column the model will use.
# In our example: lactate 139, wbc 32, sex 11. The rest have none.
df[FEATURES].isna().sum()`,
        caption: "pandas marks a blank cell as NaN, short for \u201cnot a number\u201d. A column with NaN in it still counts as numbers, so lactate is now a number column with some blanks.",
      },
      {
        type: "h2",
        text: "A blank can carry meaning",
      },
      {
        type: "p",
        text: "Sometimes the fact that a value is missing is itself useful. In our example, doctors usually order the lactate test when they are already worried about a patient, so whether the test was done says something. In this file, 34.5% of patients with no lactate result got worse, against 39.9% of those who had one.",
      },
      {
        type: "p",
        text: "So do not throw that fact away. On page 04 you will fill each blank with a typical value, and also add a yes/no column that records which rows were blank, so the model can still use it.",
      },
      {
        type: "h2",
        text: "Choose which columns the model may use",
      },
      {
        type: "p",
        text: "Not every column should be a feature. Some identify a row, some are the answer itself, and some are only known after the moment the model is meant to be used. Giving the model any of those is cheating: it would look excellent in testing and be useless in real life. This kind of mistake is called **leakage**, because information from the answer leaks into the features.",
      },
      {
        type: "p",
        text: "In our example, the score is used six hours after a patient arrives, so it may only use what is known by then:",
      },
      {
        type: "table",
        caption: "The columns in our example file, grouped by when they become known.",
        headers: ["Columns", "Known when?", "Use them?"],
        rows: [
          ["age, sex, arrival_mode, diabetes, heart_failure", "on arrival", "yes, as features"],
          ["hr, sbp, rr, temp, spo2, lactate, creatinine, wbc", "by hour 6", "yes, as features"],
          ["patient_id, hospital_id, admission_time", "on arrival", "no: they identify a row or a time. Keep them for splitting and joining tables, not for learning"],
          ["lactate_h30, icu_transfer, los_days, discharge_disposition, death_in_hospital", "after hour 6", "never: they happen after the moment of use, and some are partly the answer"],
          ["deteriorated", "at the end of the stay", "this is the label, y"],
        ],
      },
      {
        type: "p",
        text: "There are two ways to tell the model which columns to use. You can **list the columns you want to keep**, or you can **list the columns you want to remove** and keep everything else. They give the same result today. They behave differently when the data file changes.",
      },
      {
        type: "code",
        code: `# Option 1: list the columns to KEEP (do this)
FEATURES = ["age", "sex", "arrival_mode", "hr", "sbp", ...]
X = df[FEATURES]

# Option 2: list the columns to REMOVE (avoid this)
X = df.drop(columns=["patient_id", "deteriorated", "los_days", ...])`,
        caption: "Both lines build the same table of features from today\u2019s file.",
      },
      {
        type: "p",
        text: "Now imagine that next month the file comes with one extra column nobody told you about. In our example, say it is `discharged_alive`, which is only known when the patient leaves hospital, so it gives the answer away. With option 2, that column is not on your remove list, so it is kept and the model quietly starts using it. The model looks brilliant in testing and is useless in real life. With option 1, the new column is not on your keep list, so it is simply ignored. Nothing changes until a person decides to add it.",
      },
      {
        type: "p",
        text: "That is why this module always keeps a list of the columns to use, called `FEATURES`. When the data changes in a way you did not expect, the safe thing happens by default.",
      },
      {
        type: "h2",
        text: "Practice datasets built into scikit-learn",
      },
      {
        type: "p",
        text: "scikit-learn comes with a few small, tidy datasets so you can try a command without finding a file first. They are well known, already clean, and already split into features (X) and a label (y). People use them to learn, to test an idea quickly, or to show an example in a tutorial.",
      },
      {
        type: "p",
        text: "They are **not** how real work usually starts. Real data arrives as a file or a database table, often messy, which is why the tasks in this module use our example file and `pd.read_csv`. Think of the built-in datasets as a practice room, not the job.",
      },
      {
        type: "h3",
        text: "Three kinds of helper",
      },
      {
        type: "table",
        headers: ["Name starts with", "What it does", "Needs internet?"],
        rows: [
          ["`load_`", "Opens a small dataset stored inside the library itself.", "No"],
          ["`fetch_`", "Downloads a larger dataset the first time, then keeps a copy on your computer.", "Yes, the first time. It may not work in this site\u2019s in-browser editor."],
          ["`make_`", "Invents fake data to order: you choose how many rows and columns. Useful for experiments where you control everything.", "No"],
        ],
      },
      {
        type: "table",
        caption: "The load_ datasets you are most likely to meet. Each row of the table is one example; each column is one feature.",
        headers: ["Command", "Rows \u00d7 features", "What the label is"],
        rows: [
          ["`load_iris()`", "150 \u00d7 4", "which of 3 kinds of iris flower (classification)"],
          ["`load_breast_cancer()`", "569 \u00d7 30", "whether a tumour sample is malignant or benign (classification)"],
          ["`load_wine()`", "178 \u00d7 13", "which of 3 growers made the wine (classification)"],
          ["`load_digits()`", "1,797 \u00d7 64", "which digit, 0 to 9, a small handwritten image shows (classification)"],
          ["`load_diabetes()`", "442 \u00d7 10", "a number measuring how the disease progressed after a year (regression)"],
        ],
      },
      {
        type: "p",
        text: "**Classification** means the label is a category, such as malignant or benign. **Regression** means the label is a number, such as a price or a score.",
      },
      {
        type: "h3",
        text: "Loading one and looking inside",
      },
      {
        type: "code",
        code: `from sklearn.datasets import load_breast_cancer

# as_frame=True gives pandas tables, with column names
data = load_breast_cancer(as_frame=True)

data.data            # X: a table of 569 rows and 30 feature columns
data.target          # y: one label per row, 0 or 1
data.feature_names   # the 30 column names, such as "mean radius"
data.target_names    # what 0 and 1 mean: ["malignant", "benign"]
print(data.DESCR)    # a written description: where the data came from`,
        caption: "What comes back is a bundle of named parts, a bit like a labelled box. You reach each part with a dot.",
      },
      {
        type: "p",
        text: "If you only want X and y, ask for them directly:",
      },
      {
        type: "code",
        code: `X, y = load_breast_cancer(return_X_y=True, as_frame=True)`,
        caption: "Same data, without the extra parts. X is a pandas DataFrame and y is a pandas Series.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "Always check what 0 and 1 mean",
        text: "In `load_breast_cancer`, 0 means **malignant** and 1 means **benign**. Many people assume the opposite and then read every result backwards. Before trusting any label, print `target_names` or read `DESCR`. The same habit applies to your own files: in our example data, `deteriorated` is 1 when the patient got worse.",
      },
      {
        type: "h3",
        text: "Making fake data to order",
      },
      {
        type: "code",
        code: `from sklearn.datasets import make_classification

# 500 invented rows, 6 features, a 0/1 label
X, y = make_classification(n_samples=500, n_features=6, random_state=0)`,
        caption: "random_state=0 makes the same \u201crandom\u201d data every time you run it, so your results can be repeated.",
      },
      {
        type: "h3",
        text: "What you are expected to know",
      },
      {
        type: "ul",
        items: [
          "That these practice datasets exist, and what `load_`, `fetch_`, and `make_` mean.",
          "How to load one and get X and y, with `as_frame=True` for pandas tables or `return_X_y=True` for just the two parts.",
          "How to find out what the label means, with `target_names` or `DESCR`.",
          "That they are clean on purpose, so a model that works on them may still struggle on real, messy data like our example file.",
        ],
      },
      {
        type: "p",
        text: "You do not need to memorize the list of datasets. None of the graded tasks use them; they are for trying things out.",
      },
      {
        type: "reveal",
        title: "Check yourself",
        prompt: "You load `load_breast_cancer` and your model predicts 1 for a sample. Is the model saying the tumour is malignant?",
        answer: "No. In this dataset 1 means benign. `data.target_names` is `[\"malignant\", \"benign\"]`, so position 0 is malignant and position 1 is benign.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Coming up in the tasks",
        text: "Nothing to do yet: keep reading. After the last concept page and the knowledge check, the task **Read the export** asks you to load our example file this way and pick out X and y.",
      },
    ],
  },
  {
    slug: "train-test",
    number: "03",
    title: "Train-test data",
    minutes: 25,
    summary: "Why you keep some rows aside before the model learns anything, and the two common ways to choose which rows: at random, or by date.",
    blocks: [
      {
        type: "p",
        text: "Before a model learns anything, you put some of your rows aside and do not let the model see them. Those rows are the **test data**. The rest are the **training data**, the rows the model learns from. At the very end, you check the model on the test data, once.",
      },
      {
        type: "h2",
        text: "Why bother?",
      },
      {
        type: "p",
        text: "Think of a teacher who hands out the practice questions, then sets an exam made of the very same questions. A student who memorized the answers gets full marks without understanding anything. The teacher learns nothing about how the student will do on new questions.",
      },
      {
        type: "p",
        text: "A model is the same. Checked on the rows it learned from, it can look excellent just because it remembers them. What you actually want to know is how it does on rows it has never seen, because that is what happens when you use it for real. The test data stands in for those future rows.",
      },
      {
        type: "p",
        text: "So the rule for this whole module is: **the test data is only for the final check.** Nothing learns from it, including the cleaning steps and the settings you will meet on later pages. Every later page is partly about keeping this rule.",
      },
      {
        type: "h2",
        text: "Splitting at random",
      },
      {
        type: "p",
        text: "The simplest way is to shuffle the rows and cut off a share for testing. scikit-learn does this with `train_test_split`:",
      },
      {
        type: "code",
        code: `from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.25,   # put 25% of the rows aside for testing
    random_state=0,   # shuffle the same way every time you run it
    stratify=y,       # keep the share of 1s the same on both sides
)`,
        caption: "You get back four pieces: the features and labels for training, and the features and labels for testing.",
      },
      {
        type: "p",
        text: "In our example file there are 600 rows, so `test_size=0.25` puts 150 aside and leaves 450 for training. Without `random_state`, every run would shuffle differently and give slightly different results, which makes it hard to compare your work from one day to the next.",
      },
      {
        type: "h3",
        text: "What stratify does",
      },
      {
        type: "p",
        text: "A shuffle is down to chance, and chance can be lopsided. In our example file, 38.7% of the rows have the label 1 (the patient got worse). A plain random cut can give the training side more of them and the test side fewer. `stratify=y` stops that: it makes sure both sides keep the same share of 1s as the whole file.",
      },
      {
        type: "table",
        caption: "Our example file, split 75/25 with random_state=0. Each number is the share of rows with the label 1 on that side.",
        headers: ["How you split", "Training side", "Test side"],
        rows: [
          ["plain random cut", "0.404 (40.4%)", "0.333 (33.3%)"],
          ["with `stratify=y`", "0.387 (38.7%)", "0.387 (38.7%)"],
        ],
      },
      {
        type: "p",
        text: "Without it, the test side has noticeably fewer 1s than real life, so the final check would describe a slightly different world from the one the model will work in. When the label is a category, as here, use `stratify=y` by default.",
      },
      {
        type: "h2",
        text: "Splitting by date",
      },
      {
        type: "p",
        text: "A random split answers one question: does the model work on rows like the ones it learned from? But a model is usually used **later**, on rows that do not exist yet. Things drift over time: in our example, new staff, new equipment, a different season. A random split hides that, because past and future rows are mixed on both sides.",
      },
      {
        type: "p",
        text: "To test the way the model will really be used, split by date instead: train on the earlier rows, test on the later ones. In our example file, that means training on the 450 earliest admissions (up to 3 December 2023) and testing on the 150 latest (from 4 December 2023).",
      },
      {
        type: "code",
        code: `# 1. Put the rows in date order, oldest first
ordered = df.sort_values(["admission_time", "patient_id"], kind="stable")

# 2. How many rows go in the test set: 25% of 600 is 150
n_test = round(len(ordered) * 0.25)

# 3. Everything except the last 150 is training; the last 150 are the test set
train, test = ordered.iloc[:-n_test], ordered.iloc[-n_test:]`,
        caption: "Sorting by patient_id as well as time settles the order of two admissions at the same moment, so the split is the same every time. iloc picks rows by position: [:-150] means all but the last 150, and [-150:] means the last 150.",
      },
      {
        type: "p",
        text: "This split is done with pandas rather than a scikit-learn command, because all it needs is sorting and cutting.",
      },
      {
        type: "h2",
        text: "Keep the row labels",
      },
      {
        type: "p",
        text: "Every pandas table has row labels on the left, called the **index**. After a split, each row keeps its original label, so you can always trace a prediction back to the exact row it came from, in our example the exact patient. Do not call `reset_index()` after splitting: it renumbers the rows from 0, and a later results table can end up matched to the wrong rows.",
      },
      {
        type: "h2",
        text: "Other ways to split",
      },
      {
        type: "p",
        text: "You do not need these yet. They are here so the names are familiar when you meet them.",
      },
      {
        type: "table",
        headers: ["Tool", "Use it when"],
        rows: [
          ["`train_test_split(..., stratify=y)`", "each row is independent of the others and you want one random test set"],
          ["a date cut, as above", "the model will be used on future rows"],
          ["`GroupShuffleSplit`", "one person (or customer, or device) has several rows, and all of them must land on the same side"],
          ["`StratifiedKFold`, `GroupKFold`, `TimeSeriesSplit`", "splitting many times over, called cross-validation. Page 06 explains it"],
        ],
      },
      {
        type: "reveal",
        title: "Check yourself",
        prompt: "Imagine a different file where one patient appears three times, once for each hospital stay. A random split puts two of their rows in training and one in the test set. Why might the test score now look better than it should?",
        answer: "The model has already seen that patient twice, so it may recognize them in the test set instead of genuinely predicting. The test set is meant to contain only examples the model has never met. Keep all of one patient\u2019s rows on the same side, with `GroupShuffleSplit`, or split by date.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Coming up in the tasks",
        text: "Nothing to do yet: keep reading. Later, the task **Hold out the test set** asks you to set rows of our example file aside in both ways this page describes.",
      },
    ],
  },
  {
    slug: "data-preparation",
    number: "04",
    title: "Data preparation",
    minutes: 35,
    summary: "Turn a messy table into clean numbers a model can learn from: fill the blanks, turn categories into numbers, put columns on the same scale, and do it all without peeking at the test data.",
    blocks: [
      {
        type: "p",
        text: "Most models in scikit-learn expect a table that is **only numbers**, with **no blank cells**. Many also work better when every column is on a similar scale. Real data is rarely like that: it has gaps, words, and columns measured in very different units. Preparing the data means fixing those problems before the model sees it.",
      },
      {
        type: "p",
        text: "In scikit-learn, each fix is done by a tool called a **transformer**. Transformers use the same two-step pattern as models. First `fit` looks at the training data and learns something, such as the middle value of a column. Then `transform` uses what was learned to change the data. `fit_transform` does both at once.",
      },
      {
        type: "h2",
        text: "Four common problems and their fixes",
      },
      {
        type: "table",
        headers: ["Problem", "Tool", "What it learns during fit", "What it does during transform"],
        rows: [
          ["blank cells in a number column", "`SimpleImputer(strategy=\"median\")`", "each column\u2019s middle value (the median)", "fills each blank with that value"],
          ["blank cells in a category column", "`SimpleImputer(strategy=\"most_frequent\")`", "each column\u2019s most common value", "fills each blank with that value"],
          ["words instead of numbers, such as walk_in or ambulance", "`OneHotEncoder(handle_unknown=\"ignore\")`", "which categories exist", "makes one 0/1 column per category"],
          ["columns in very different units", "`StandardScaler()`", "each column\u2019s average and spread", "rescales each column to a similar range around 0"],
        ],
      },
      {
        type: "p",
        text: "**Imputing** means filling in a missing value with a sensible guess. The median is the middle value when the column is sorted; it is used rather than the average because one extreme value cannot drag it far. `add_indicator=True` also adds the yes/no column from page 02 that records which rows were blank.",
      },
      {
        type: "p",
        text: "**One-hot encoding** turns a column of words into several 0/1 columns, one per word. In our example, `arrival_mode` becomes three columns: ambulance, transfer, and walk_in. A patient who walked in has 1 in the walk_in column and 0 in the others. With `handle_unknown=\"ignore\"`, a word the encoder never saw during fit, say \u201chelicopter\u201d, gives 0 in all three instead of an error.",
      },
      {
        type: "p",
        text: "**Scaling** matters because age (around 20 to 90) and lactate (around 0.5 to 6) live on very different ranges. Some models, such as logistic regression, compare columns against each other and can be thrown off by that. Decision trees and random forests look at one column at a time and do not need scaling, but it does them no harm.",
      },
      {
        type: "h2",
        text: "Different fixes for different columns",
      },
      {
        type: "p",
        text: "Number columns and category columns need different fixes. `ColumnTransformer` lets you say which recipe goes with which columns. Inside each recipe, `Pipeline` chains steps so they run in order. Here is the recipe for our example data:",
      },
      {
        type: "code",
        code: `from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

# Recipe for number columns: fill blanks (and flag them), then rescale
numeric = Pipeline([
    ("impute", SimpleImputer(strategy="median", add_indicator=True)),
    ("scale", StandardScaler()),
])

# Recipe for category columns: fill blanks, then turn words into 0/1 columns
categorical = Pipeline([
    ("impute", SimpleImputer(strategy="most_frequent")),
    ("onehot", OneHotEncoder(handle_unknown="ignore")),
])

# Send each group of columns to its recipe.
# NUMERIC and CATEGORICAL are lists of column names.
pre = ColumnTransformer([
    ("num", numeric, NUMERIC),
    ("cat", categorical, CATEGORICAL),
])
# Any column not listed in NUMERIC or CATEGORICAL is dropped.`,
        caption: "Each step gets a short name, such as \"impute\" or \"num\". The names matter later, on page 07, when you adjust a step\u2019s settings.",
      },
      {
        type: "p",
        text: "Here is what the recipe produces on the training rows of our example file:",
      },
      {
        type: "terminal",
        text: ">>> Xt = pre.fit_transform(X_train)\n>>> Xt.shape\n(450, 18)\n>>> pd.DataFrame(Xt, columns=pre.get_feature_names_out()).iloc[:2, [0, 6, 11, 13, 15]].round(3)\n   num__age  num__lactate  num__missingindicator_lactate  cat__sex_F  cat__arrival_mode_ambulance\n0     1.204        -0.928                         -0.565         1.0                          0.0\n1    -1.427        -0.271                          1.769         0.0                          0.0",
      },
      {
        type: "p",
        text: "The 13 columns that went in came out as 18, all numbers, with no blanks:",
      },
      {
        type: "ul",
        items: [
          "11 rescaled number columns,",
          "2 yes/no columns flagging blanks, for lactate and wbc, the two number columns that had gaps in the training rows,",
          "2 columns for sex (F and M), and",
          "3 columns for arrival mode.",
        ],
      },
      {
        type: "p",
        text: "Row 1 is a patient whose lactate was `not_drawn`. The imputer filled it with the training median, 1.5253, and the scaler then rescaled it to \u22120.271. The blank flag for that row is set, which after scaling shows as 1.769 rather than 1.",
      },
      {
        type: "h2",
        text: "Learn only from the training rows",
      },
      {
        type: "p",
        text: "Every transformer above learns something during `fit`: a median, an average, a list of categories. Page 03\u2019s rule applies to them too: **they must learn from the training rows only.** If you call `pre.fit_transform(X)` on the whole table before splitting, the test rows have already shaped the medians and averages. The final check is then no longer on unseen data.",
      },
      {
        type: "p",
        text: "The safe way is to put the preparation and the model into one `Pipeline`. Then a single `fit` on the training rows trains every step in the right order, and the test rows are only ever transformed, never learned from:",
      },
      {
        type: "code",
        code: `from sklearn.linear_model import LogisticRegression

pipe = Pipeline([
    ("prep", pre),                                  # the recipe from above
    ("model", LogisticRegression(max_iter=1000)),   # the model
])

pipe.fit(X_train, y_train)            # every step learns from the training rows
pipe.predict_proba(X_test)[:, 1]      # the test rows are only transformed, then scored`,
        caption: "max_iter=1000 gives logistic regression more attempts to finish learning. Without it, it sometimes stops early with a warning.",
      },
      {
        type: "h2",
        text: "When a score looks too good",
      },
      {
        type: "p",
        text: "The worst kind of leakage, from page 02, is a feature that already contains the answer. In our example, `los_days` is how many days the patient stayed in hospital, known only when they leave. Add it to the features and the model\u2019s score (ROC AUC, explained on page 05) jumps from 0.905 to 0.997. No model that only knows the first six hours is that good. When a result looks too good to be true, look for a column that comes from the future.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Coming up in the tasks",
        text: "Nothing to do yet: keep reading. Later, two tasks use this page: **Make every column a number** builds the cleaning recipe, and **Fit on the past only** joins it to a model in a pipeline.",
      },
    ],
  },
  {
    slug: "evaluation",
    number: "05",
    title: "Evaluation",
    minutes: 40,
    summary: "You have fitted a model; now find out how good it is. What the model gives you, the confusion matrix, the scores for classification and for regression, and which rows to measure on.",
    blocks: [
      {
        type: "p",
        text: "At the end of page 04 you fitted a pipeline: preparation plus a model. The next question is the obvious one: **how good is it?** Answering that is called **evaluation**. You take rows where you already know the true answer, ask the fitted model for its answer, and compare the two. The result is a **score**, also called a **metric**.",
      },
      {
        type: "h2",
        text: "Which rows to measure on",
      },
      {
        type: "p",
        text: "Not the training rows: the model has seen those, so it looks better on them than it really is (page 03). And not the test rows either: they are kept for the final check on page 08. So set aside part of the **training** rows once more. This extra slice is called a **validation set**: rows for checking your work along the way, while the test set stays untouched.",
      },
      {
        type: "code",
        code: `from sklearn.model_selection import train_test_split

# Split the training rows again: most for fitting, some for checking
X_fit, X_val, y_fit, y_val = train_test_split(
    X_train, y_train, test_size=0.25, random_state=0, stratify=y_train,
)

pipe.fit(X_fit, y_fit)                    # learn from 337 rows
answers = pipe.predict(X_val)             # 0 or 1 for each of the 113 validation rows
proba = pipe.predict_proba(X_val)[:, 1]   # the chance of 1 for each of them`,
        caption: "In our example the 450 training rows become 337 for fitting and 113 for validation. stratify=y_train keeps the share of 1s the same in both.",
      },
      {
        type: "p",
        text: "You can see why the training rows will not do. The same model scores 0.927 on ROC AUC (explained below) on the rows it learned from, but 0.897 on the validation rows it has never seen. The second number is the honest one.",
      },
      {
        type: "p",
        text: "One validation set is a single, somewhat lucky or unlucky sample. Page 06 improves on it with cross-validation, which repeats this check several times. The scores themselves are the same, and this page explains what they mean.",
      },
      {
        type: "p",
        text: "Which scores to use depends on what kind of label you are predicting (page 02): a **category** such as got worse / stayed well (**classification**), or a **number** such as days in hospital (**regression**). Classification comes first, because it is what our example does.",
      },
      {
        type: "h2",
        text: "Evaluating a classification model",
      },
      {
        type: "h3",
        text: "First, what the model gives you",
      },
      {
        type: "p",
        text: "A classification model gives each row **one** probability, and it is always the chance that the label is **1**. In our example, that is the chance the patient **gets worse**. It is not the chance that the model is right.",
      },
      {
        type: "table",
        headers: ["The model gives", "What it means", "So the model is leaning towards"],
        rows: [
          ["0.9", "90% chance of getting worse", "1, quite sure"],
          ["0.6", "60% chance of getting worse", "1, unsure"],
          ["0.4", "40% chance of getting worse, so 60% chance of staying well", "0, unsure"],
          ["0.1", "10% chance of getting worse, so 90% chance of staying well", "0, quite sure"],
        ],
      },
      {
        type: "p",
        text: "So for a patient who really stayed well, a **low** number is the model being **right**: 0.1 means it is 90% sure they will stay well. A good model gives high numbers to rows that really are 1 and low numbers to rows that really are 0. In both cases the number points at the true answer.",
      },
      {
        type: "p",
        text: "`predict` turns each probability into a yes/no answer using a **cut-off** of 0.5: at or above it means 1, below it means 0. Page 08 is about choosing a better cut-off.",
      },
      {
        type: "p",
        text: "To see how each score works, start tiny: five patients, where we already know what happened.",
      },
      {
        type: "table",
        caption: "A tiny example, used to show how every classification score is worked out.",
        headers: ["Patient", "What really happened", "Chance of getting worse, according to the model", "Answer at cut-off 0.5"],
        rows: [
          ["A", "got worse (1)", "0.9", "1"],
          ["B", "got worse (1)", "0.4", "0"],
          ["C", "stayed well (0)", "0.6", "1"],
          ["D", "stayed well (0)", "0.3", "0"],
          ["E", "stayed well (0)", "0.1", "0"],
        ],
      },
      {
        type: "h3",
        text: "The confusion matrix",
      },
      {
        type: "p",
        text: "Every yes/no answer lands in one of four boxes, depending on what the model said and what really happened. Laid out as a 2 \u00d7 2 grid, the four boxes are called the **confusion matrix**, because it shows exactly where the model gets confused. Almost every classification score is worked out from it, so it is the first thing to look at.",
      },
      {
        type: "table",
        caption: "The confusion matrix for the five patients.",
        headers: ["", "Model said 0", "Model said 1"],
        rows: [
          ["**Really 0**", "**true negative**: correctly left alone. D and E (2)", "**false positive**: a false alarm. C (1)"],
          ["**Really 1**", "**false negative**: missed. B (1)", "**true positive**: correctly flagged. A (1)"],
        ],
      },
      {
        type: "p",
        text: "\u201cPositive\u201d means the model said 1, and \u201cnegative\u201d that it said 0. \u201cTrue\u201d and \u201cfalse\u201d say whether it was right. The two boxes on the diagonal (true negative, true positive) are the correct answers; the other two are the mistakes.",
      },
      {
        type: "p",
        text: "scikit-learn gives you the same grid as an array of counts, laid out like the table above: **rows are what really happened, columns are what the model said**, with 0 first and 1 second.",
      },
      {
        type: "code",
        code: `from sklearn.metrics import confusion_matrix

confusion_matrix([1, 1, 0, 0, 0],    # what really happened: A, B, C, D, E
                 [1, 0, 1, 0, 0])    # what the model said
# array([[2, 1],     really 0:  2 true negatives, 1 false positive
#        [1, 1]])    really 1:  1 false negative, 1 true positive

tn, fp, fn, tp = confusion_matrix(y_val, answers).ravel()   # the four counts by name`,
        caption: "ravel() flattens the grid into four numbers in the order true negative, false positive, false negative, true positive.",
      },
      {
        type: "p",
        text: "Here is the real confusion matrix for our fitted pipeline on the 113 validation rows:",
      },
      {
        type: "table",
        caption: "Logistic regression pipeline, validation rows of our example data, cut-off 0.5. 43 of the 113 patients really got worse.",
        headers: ["", "Model said 0", "Model said 1"],
        rows: [
          ["**Really 0** (70 patients)", "61 correctly left alone", "9 false alarms"],
          ["**Really 1** (43 patients)", "8 missed", "35 correctly flagged"],
        ],
      },
      {
        type: "h3",
        text: "Scores read from the confusion matrix",
      },
      {
        type: "p",
        text: "Each of these scores is a different question asked of the four boxes:",
      },
      {
        type: "table",
        headers: ["Score", "Question it answers", "Five patients", "Validation rows"],
        rows: [
          ["**accuracy**", "Of all rows, what share did the model get right?", "3 of 5 = 0.60", "96 of 113 = **0.850**"],
          ["**sensitivity** (also called recall)", "Of the rows that really are 1, what share did it catch?", "1 of 2 = 0.50", "35 of 43 = **0.814**"],
          ["**specificity**", "Of the rows that really are 0, what share did it correctly leave alone?", "2 of 3 = 0.67", "61 of 70 = **0.871**"],
          ["**PPV** (positive predictive value, also called precision)", "When it says 1, how often is it right?", "1 of 2 = 0.50", "35 of 44 = **0.795**"],
          ["**NPV** (negative predictive value)", "When it says 0, how often is it right?", "2 of 3 = 0.67", "61 of 69 = **0.884**"],
        ],
      },
      {
        type: "p",
        text: "Why so many? Because the two kinds of mistake usually cost different amounts. In our example, a **missed** patient (false negative) may get worse with nobody watching, while a **false alarm** (false positive) costs a nurse some time. Sensitivity tells you about the first kind, specificity about the second. On the validation rows, the model catches 81% of the patients who get worse and misses 8 of them.",
      },
      {
        type: "p",
        text: "**The trouble with accuracy.** It is the easiest score to understand, but it can mislead when one answer is much more common. In the training rows of our example, 61.6% of patients are 0. A lazy model that always says 0 is right 61.6% of the time without having learned anything, yet it catches **none** of the patients who get worse: its sensitivity is 0. Always look at more than accuracy.",
      },
      {
        type: "p",
        text: "**Moving the cut-off changes these scores.** In the five-patient example, lowering the cut-off to 0.35 also flags patient B (0.4), so sensitivity rises from 0.50 to 1.00. In general a lower cut-off raises sensitivity and lowers specificity, because more rows get flagged, wrongly as well as rightly. Choosing that balance is what page 08 does.",
      },
      {
        type: "h3",
        text: "Scores that judge the probabilities",
      },
      {
        type: "p",
        text: "The scores above throw detail away: 0.51 and 0.99 both become a plain 1. The next two look at the probabilities themselves, and need no cut-off at all.",
      },
      {
        type: "p",
        text: "**ROC AUC: are the 1s placed above the 0s?** Pair every patient who got worse with every patient who stayed well. That makes 2 \u00d7 3 = 6 pairs. For each pair, ask: **did the patient who got worse get the higher number?**",
      },
      {
        type: "table",
        headers: ["Pair", "Compare", "Right way round?"],
        rows: [
          ["A and C", "0.9 vs 0.6", "yes"],
          ["A and D", "0.9 vs 0.3", "yes"],
          ["A and E", "0.9 vs 0.1", "yes"],
          ["B and C", "0.4 vs 0.6", "no: C stayed well, yet the model thought C more likely to get worse than B"],
          ["B and D", "0.4 vs 0.3", "yes"],
          ["B and E", "0.4 vs 0.1", "yes"],
        ],
      },
      {
        type: "p",
        text: "5 of the 6 pairs are the right way round, so the ROC AUC is 5 \u00f7 6 = **0.83**. That is what the number means: the share of such pairs the model puts the right way round. **1.0** means every pair is right. **0.5** is what random numbers would give, like tossing a coin. On the validation rows, our pipeline scores **0.897**: about 9 pairs in 10 are the right way round.",
      },
      {
        type: "p",
        text: "**Where the name comes from.** ROC stands for **receiver operating characteristic**. The idea was first used in the 1940s to judge radar operators: how well could a person watching a radar receiver tell a real aircraft from random noise? A **ROC curve** is a chart that shows, for every possible cut-off, how many of the real 1s get caught against how many of the 0s get a false alarm. **AUC** stands for **area under the curve**. It works out to exactly the same number as the pair-counting above, so you can use it without drawing the chart.",
      },
      {
        type: "p",
        text: "**Brier score: how close are the probabilities?** For each row, take the gap between the model\u2019s number and what really happened (1 or 0), square it, and average over all rows. **Lower is better**; 0 would be perfect.",
      },
      {
        type: "table",
        headers: ["Patient", "Model\u2019s number", "What happened", "Gap", "Gap squared"],
        rows: [
          ["A", "0.9", "1", "0.1", "0.01"],
          ["B", "0.4", "1", "0.6", "0.36"],
          ["C", "0.6", "0", "0.6", "0.36"],
          ["D", "0.3", "0", "0.3", "0.09"],
          ["E", "0.1", "0", "0.1", "0.01"],
        ],
      },
      {
        type: "p",
        text: "The average of the last column is 0.83 \u00f7 5 = **0.166**. Squaring means a confident wrong answer costs much more than a hesitant one. Where ROC AUC only cares about the order of the numbers, the Brier score also cares whether the numbers themselves can be trusted. On the validation rows our pipeline scores **0.126**.",
      },
      {
        type: "code",
        code: `from sklearn.metrics import (
    accuracy_score, recall_score, precision_score, roc_auc_score, brier_score_loss,
)

accuracy_score(y_val, answers)      # 0.850  yes/no scores take the answers
recall_score(y_val, answers)        # 0.814  (sensitivity)
precision_score(y_val, answers)     # 0.795  (PPV)
tn / (tn + fp)                      # 0.871  specificity, from the confusion matrix

roc_auc_score(y_val, proba)         # 0.897  probability scores take the probabilities
brier_score_loss(y_val, proba)      # 0.126`,
        caption: "Our validation rows. scikit-learn has no function named for specificity or NPV, so you work them out from the four counts.",
      },
      {
        type: "h2",
        text: "Evaluating a regression model",
      },
      {
        type: "p",
        text: "When the label is a **number**, such as how many days a patient stays in hospital, an answer is never simply right or wrong. It is off by some amount. So regression scores measure **how far off** the model is. There is no confusion matrix and no cut-off.",
      },
      {
        type: "p",
        text: "Again, start tiny. Four patients, how many days each really stayed, and what a model predicted:",
      },
      {
        type: "table",
        headers: ["Patient", "Really stayed (days)", "Model predicted", "Off by", "Off by, squared"],
        rows: [
          ["P", "3", "4", "1", "1"],
          ["Q", "5", "5", "0", "0"],
          ["R", "2", "4", "2", "4"],
          ["S", "8", "5", "3", "9"],
        ],
      },
      {
        type: "table",
        headers: ["Score", "How it is worked out", "Four patients", "Better when"],
        rows: [
          ["**MAE**, mean absolute error", "the average of how far off each prediction is", "(1 + 0 + 2 + 3) \u00f7 4 = **1.5 days**", "lower"],
          ["**MSE**, mean squared error", "the average of the squared gaps; big misses count much more", "(1 + 0 + 4 + 9) \u00f7 4 = **3.5**", "lower"],
          ["**RMSE**, root mean squared error", "the square root of MSE, which brings it back to the label\u2019s units", "\u221a3.5 = **1.87 days**", "lower"],
          ["**R\u00b2** (R squared)", "how much better than always guessing the average: 1 is perfect, 0 is no better than the average, below 0 is worse", "**0.33**", "higher"],
        ],
      },
      {
        type: "p",
        text: "**MAE** is the easiest to explain: \u201con average the model is 1.5 days off\u201d. **RMSE** is in the same units but punishes big misses more, so it is always at least as large as MAE; a big gap between the two means a few predictions are badly off. **R\u00b2** compares the model with the laziest possible guess. The real stays average 4.5 days. Always guessing 4.5 would give an MSE of 5.25. The model\u2019s MSE is 3.5, so it removes a third of that error: R\u00b2 = 1 \u2212 3.5 \u00f7 5.25 = 0.33.",
      },
      {
        type: "p",
        text: "Here it is on a real regression dataset, `load_diabetes` from page 02. The label is a number measuring how much each patient\u2019s disease progressed after a year (from 25 to 346). The model is compared with a **baseline** that always predicts the average:",
      },
      {
        type: "code",
        code: `from sklearn.datasets import load_diabetes
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

X, y = load_diabetes(return_X_y=True, as_frame=True)
X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.25, random_state=0)

for model in [LinearRegression(), DummyRegressor()]:   # DummyRegressor always predicts the average
    pred = model.fit(X_train, y_train).predict(X_val)
    print(mean_absolute_error(y_val, pred),
          root_mean_squared_error(y_val, pred),
          r2_score(y_val, pred))`,
      },
      {
        type: "table",
        caption: "load_diabetes, 111 validation rows.",
        headers: ["Model", "MAE", "RMSE", "R\u00b2"],
        rows: [
          ["`LinearRegression`", "45.1", "56.4", "0.359"],
          ["`DummyRegressor` (always the average)", "58.3", "70.5", "0.000"],
        ],
      },
      {
        type: "p",
        text: "The model is off by 45 points on average, against 58 for the baseline, and its R\u00b2 of 0.36 means it explains about a third of the variation the baseline cannot. Useful, but far from perfect. Without the baseline row, \u201c45.1\u201d alone would be hard to judge.",
      },
      {
        type: "h2",
        text: "Scores by name",
      },
      {
        type: "p",
        text: "Many scikit-learn tools take a `scoring=` setting, where you give the score\u2019s name as text. You will use this on page 06.",
      },
      {
        type: "table",
        headers: ["Kind of label", "Name to pass", "Score"],
        rows: [
          ["category", "`\"accuracy\"`, `\"recall\"`, `\"precision\"`, `\"roc_auc\"`", "accuracy, sensitivity, PPV, ROC AUC"],
          ["category", "`\"neg_brier_score\"`", "Brier score, made negative"],
          ["number", "`\"neg_mean_absolute_error\"`, `\"neg_root_mean_squared_error\"`", "MAE and RMSE, made negative"],
          ["number", "`\"r2\"`", "R\u00b2"],
        ],
      },
      {
        type: "p",
        text: "Why \u201cneg\u201d? scikit-learn\u2019s tools always treat a **higher** score as better. For scores where lower is better, such as MAE, it reports them with a minus sign, so that \u221245 counts as better than \u221258. Just drop the minus sign when you read them.",
      },
      {
        type: "reveal",
        title: "Check yourself",
        prompt: "A classification model scores accuracy 0.95 on a file where 95% of rows are 0. Is it a good model?",
        answer: "You cannot tell yet, and it may be useless. A model that always says 0 also scores 0.95 on that file, while catching none of the 1s. Look at the confusion matrix, its sensitivity, and its ROC AUC before trusting it.",
      },
      {
        type: "reveal",
        title: "Check yourself",
        prompt: "A regression model predicting house prices has an MAE of \u00a312,000 and an RMSE of \u00a345,000. What does the big gap between them suggest?",
        answer: "Most predictions are fairly close, but a few are badly off. RMSE squares the misses before averaging, so a handful of large errors pushes it far above MAE. Look at the rows with the largest errors.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Coming up in the tasks",
        text: "Nothing to do yet: keep reading. Later, **Pick a model family** compares models on ROC AUC, and **From probability to alarm** asks you to calculate sensitivity, specificity, PPV, NPV, ROC AUC, and the Brier score yourself.",
      },
    ],
  },
  {
    slug: "model-selection",
    number: "06",
    title: "Model selection",
    minutes: 30,
    summary: "Compare several kinds of model fairly, using only the training rows, and choose one with the uncertainty in view.",
    blocks: [
      {
        type: "p",
        text: "scikit-learn offers many kinds of model, and you rarely know in advance which will do best on your data. **Model selection** means trying a few and choosing one. This page is about choosing the kind of model. Page 07 is about adjusting its settings.",
      },
      {
        type: "h2",
        text: "Why not just use the test data?",
      },
      {
        type: "p",
        text: "The obvious idea is to train each model and check them all on the test data. The trouble is that every look at the test data helps you make a decision, and then the test data has quietly become part of how you built the model. By the end it is no longer a fair final check. Page 03\u2019s rule stands: the test data is for the final check only.",
      },
      {
        type: "p",
        text: "So the comparison has to happen inside the training data. Page 05 did that with one validation set. That works, but a single set of 113 rows is a small sample: a model can look better or worse than it really is just by luck of which rows landed there. Cross-validation fixes this by repeating the check several times on different slices.",
      },
      {
        type: "h2",
        text: "Cross-validation: many small tests inside the training data",
      },
      {
        type: "p",
        text: "**Cross-validation** cuts the training rows into equal parts, called **folds**, often 5. It then trains the model 5 times. Each time, one fold is held back as a mini test set, and the model learns from the other 4. Every row gets to be in a mini test set exactly once.",
      },
      {
        type: "table",
        caption: "5-fold cross-validation. Each round tests on a different fold.",
        headers: ["Round", "Learns from", "Tested on"],
        rows: [
          ["1", "folds 2, 3, 4, 5", "fold 1"],
          ["2", "folds 1, 3, 4, 5", "fold 2"],
          ["3", "folds 1, 2, 4, 5", "fold 3"],
          ["4", "folds 1, 2, 3, 5", "fold 4"],
          ["5", "folds 1, 2, 3, 4", "fold 5"],
        ],
      },
      {
        type: "p",
        text: "You end up with 5 scores instead of one. Their average tells you how good the model is. How much they differ from each other tells you how sure you can be about that average.",
      },
      {
        type: "code",
        code: `from sklearn.model_selection import StratifiedKFold, cross_val_score

# How to cut the training rows: 5 folds, shuffled, with the same share of 1s in each
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)

# Train and test 5 times; get one score per fold
scores = cross_val_score(pipe, X_train, y_train, cv=cv, scoring="roc_auc")

scores.mean()   # the average score
scores.std()    # how much the 5 scores differ (the standard deviation)`,
        caption: "Pass the whole pipeline from page 04, not just the model. Then in each round the filling, scaling, and encoding learn only from that round\u2019s 4 training folds.",
      },
      {
        type: "h2",
        text: "Which score to compare on",
      },
      {
        type: "p",
        text: "The `scoring` setting decides how each fold is marked. Page 05 explains what each score means. Here are three of them for logistic regression on our example data:",
      },
      {
        type: "table",
        caption: "Logistic regression on the training rows of our example file, 5-fold cross-validation.",
        headers: ["scoring=", "What it measures", "Score"],
        rows: [
          ["`\"accuracy\"`", "share of rows labelled correctly", "0.844 (always saying 0 gets 0.616)"],
          ["`\"roc_auc\"`", "how well it ranks 1s above 0s", "0.905 (always saying 0 gets 0.500)"],
          ["`\"average_precision\"`", "another ranking score, useful when 1s are rare", "0.828"],
        ],
      },
      {
        type: "p",
        text: "Accuracy looks good at 0.844 until you see that always saying 0 already gets 0.616. This module compares models on ROC AUC. It does not depend on a cut-off, which is only chosen later, on page 08, and it shows at a glance how far a model is above the 0.5 of guessing.",
      },
      {
        type: "h2",
        text: "Always include a baseline",
      },
      {
        type: "p",
        text: "A **baseline** is a model that does not even look at the features. `DummyClassifier` simply guesses the same probability for every row, the share of 1s in the training data. If a real model cannot clearly beat it, the model has not learned anything useful. Here are four candidates on our example data:",
      },
      {
        type: "terminal",
        text: "          mean_auc  std_auc\nforest       0.919    0.017\ntree         0.907    0.030\nlogistic     0.905    0.016\nbaseline     0.500    0.000",
      },
      {
        type: "p",
        text: "Read it like this:",
      },
      {
        type: "ul",
        items: [
          "Every real model beats the baseline by about 0.4, so the features genuinely help predict the label.",
          "The three real models are close. The gaps between them (0.012 at most) are smaller than how much each one\u2019s score wobbles between folds (`std_auc`, up to 0.030). On a different sample of rows their order could easily change.",
          "So the numbers alone do not pick a clear winner. Choose for another reason as well: the random forest scored highest, a single decision tree gives rules a person can read, and logistic regression is quick and gives well-behaved probabilities. Any of the three is a reasonable choice, as long as you write down which one and why.",
        ],
      },
      {
        type: "h2",
        text: "Four models worth trying first",
      },
      {
        type: "p",
        text: "For a table of examples with a category label, these are good places to start. Later modules explain how each one works inside.",
      },
      {
        type: "table",
        headers: ["Model", "Good at", "Watch out for"],
        rows: [
          ["`LogisticRegression`", "fast, steady, its probabilities are usually trustworthy, and you can see how much each feature counts", "needs scaling; misses patterns where features only matter in combination"],
          ["`DecisionTreeClassifier`", "gives yes/no rules a person can read; no scaling needed", "small changes in the data can change the whole tree; memorizes the training rows unless you limit its size"],
          ["`RandomForestClassifier`", "many trees voting together; strong without much adjustment", "slower, and much harder to explain"],
          ["`HistGradientBoostingClassifier`", "often the most accurate on tables; copes with blank cells by itself", "has more settings to adjust"],
        ],
      },
      {
        type: "callout",
        tone: "practice",
        title: "Coming up in the tasks",
        text: "Nothing to do yet: keep reading. Later, the task **Pick a model family** asks you to compare several models, and a baseline, with cross-validation on our example file.",
      },
    ],
  },
  {
    slug: "tuning",
    number: "07",
    title: "Tuning",
    minutes: 30,
    summary: "Find the best settings for the model you chose by letting scikit-learn try many combinations, each checked with cross-validation.",
    blocks: [
      {
        type: "p",
        text: "Every model has **settings** you choose before it learns, also called **hyperparameters** (page 01). A decision tree, for example, has `max_depth`, how many questions it may ask in a row, and `min_samples_leaf`, the fewest rows allowed at the end of a branch. **Tuning** means finding the settings that work best on your data.",
      },
      {
        type: "p",
        text: "Settings matter. A tree that may ask only one or two questions is too simple to find the pattern. A tree that may ask thirty can carve out a branch for almost every training row: it memorizes them and does badly on new rows. The best depth sits somewhere in between, and the only way to find it is to try several values and compare them with cross-validation, just as page 06 compared models.",
      },
      {
        type: "h2",
        text: "Naming a setting inside a pipeline",
      },
      {
        type: "p",
        text: "On page 04 the model went inside a pipeline, with the step name `\"model\"`. To reach one of its settings from outside, write the step name, **two underscores**, then the setting name: `model__max_depth`. The same pattern reaches deeper steps too, one pair of underscores per level.",
      },
      {
        type: "code",
        code: `# List the settings whose names start with model__max
>>> [k for k in pipe.get_params() if k.startswith("model__max")]
['model__max_depth', 'model__max_features', 'model__max_leaf_nodes']

# Change settings: the tree's depth, and the imputer inside the "num" recipe of "prep"
>>> pipe.set_params(model__max_depth=3, prep__num__impute__strategy="mean")`,
        caption: "pipe.get_params() lists every setting the pipeline has, under the exact names you need for tuning.",
      },
      {
        type: "h2",
        text: "Trying every combination: grid search",
      },
      {
        type: "p",
        text: "`GridSearchCV` takes a list of values for each setting, tries **every combination**, and scores each one with cross-validation. It then keeps the best one. Here it is on a decision tree in our example:",
      },
      {
        type: "code",
        code: `from sklearn.model_selection import GridSearchCV
from sklearn.tree import DecisionTreeClassifier

search = GridSearchCV(
    pipe_with_tree,                        # the pipeline, with a decision tree as the model
    {
        "model__max_depth": [2, 3, 4, 5, 6],           # 5 values to try
        "model__min_samples_leaf": [5, 10, 20, 40],    # 4 values to try
    },
    scoring="roc_auc",                     # mark each try with ROC AUC (page 06)
    cv=cv,                                 # 5 folds, as on page 06
)
search.fit(X_train, y_train)`,
        caption: "5 depths \u00d7 4 leaf sizes = 20 combinations. Each is trained 5 times, once per fold, so 100 trainings in all. The best combination is then trained one last time on all the training rows.",
      },
      {
        type: "p",
        text: "After `fit`, the results are stored in names ending in an underscore, as with every fitted tool (page 01):",
      },
      {
        type: "table",
        caption: "What the search found on our example data.",
        headers: ["Name", "What it holds", "In our example"],
        rows: [
          ["`best_params_`", "the winning combination", "`{'model__max_depth': 4, 'model__min_samples_leaf': 40}`"],
          ["`best_score_`", "the winner\u2019s average cross-validation score", "0.909"],
          ["`best_estimator_`", "the whole pipeline with the winning settings, trained on all the training rows and ready to use", "\u2014"],
          ["`cv_results_`", "a full report: every combination\u2019s scores, their average and spread, and their rank", "\u2014"],
        ],
      },
      {
        type: "p",
        text: "Do not stop at the winner. Put `cv_results_` into a DataFrame and look at the top few rows. In our example the top three combinations all score 0.909, within 0.001 of each other, so the depth hardly matters once each branch must end with at least 40 rows. Also notice that the best leaf size, 40, is the **largest** value in the list. The best value may lie beyond what you tried, so a next search should include larger ones.",
      },
      {
        type: "h2",
        text: "Trying a random sample: random search",
      },
      {
        type: "p",
        text: "With many settings, every combination quickly becomes too many to try. `RandomizedSearchCV` tries a fixed number of random combinations instead. It usually finds settings about as good, in far less time.",
      },
      {
        type: "code",
        code: `from scipy.stats import randint
from sklearn.model_selection import RandomizedSearchCV

RandomizedSearchCV(
    pipe_with_forest,                              # a pipeline with a random forest as the model
    {
        "model__max_depth": randint(2, 12),        # any whole number from 2 to 11
        "model__min_samples_leaf": randint(1, 60), # any whole number from 1 to 59
    },
    n_iter=30,                                     # try 30 random combinations
    scoring="roc_auc", cv=cv, random_state=0,
)`,
        caption: "randint(2, 12) means \u201cpick a whole number from 2 up to, but not including, 12\u201d.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "The best score is a little too hopeful",
        text: "`best_score_` is the highest of many scores measured on the same folds. Part of why it came out on top is luck, just as the best of 20 dice throws is higher than a typical throw. So the true quality of the winner is probably a little lower. That is one more reason to check on the test data only once, after all tuning is finished, and never to feed the test result back into the search.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Coming up in the tasks",
        text: "Nothing to do yet: keep reading. Later, the task **Tune without peeking** asks you to search for the best settings and report the top results.",
      },
    ],
  },
  {
    slug: "prediction",
    number: "08",
    title: "Prediction",
    minutes: 30,
    summary: "Turn the model\u2019s probabilities into yes/no decisions, measure them fairly on the test data, and save the model so it can be used later.",
    blocks: [
      {
        type: "p",
        text: "The last step is the reason for all the others: using the model on rows it has never seen, and deciding what to do with each answer. Three things are left: choosing the **cut-off** that turns a probability into a yes/no answer, doing the **final check** on the test data, and **saving** the model so it can be used later.",
      },
      {
        type: "h2",
        text: "From a probability to a yes or no",
      },
      {
        type: "terminal",
        text: ">>> pipe.predict(X_test.head(3))\narray([0, 0, 0])\n>>> pipe.predict_proba(X_test.head(3)).round(3)\narray([[0.966, 0.034],\n       [0.814, 0.186],\n       [0.812, 0.188]])",
      },
      {
        type: "p",
        text: "`predict_proba` gives two numbers per row: the chance of label 0 and the chance of label 1. They always add up to 1. In our example, the second number is the chance that the patient gets worse. `predict` simply says 1 whenever that second number is 0.5 or more, and 0 otherwise.",
      },
      {
        type: "p",
        text: "But 0.5 is just a default. The right **cut-off** (also called a **threshold**) depends on what each kind of mistake costs. In our example, missing a patient who gets worse is far more serious than a false alarm, so the cut-off should be lower than 0.5 to catch more of them. A common rule is to choose the cut-off that catches at least 80% of the rows whose label is 1.",
      },
      {
        type: "p",
        text: "Page 05 defined the scores that count right and wrong answers. The two that matter most here are **sensitivity**, the share of real 1s the model catches, and **specificity**, the share of real 0s it correctly leaves alone. Lowering the cut-off raises sensitivity (more 1s caught) but usually lowers specificity (more false alarms). Choosing a cut-off is choosing that balance.",
      },
      {
        type: "h2",
        text: "Choose the cut-off without touching the test data",
      },
      {
        type: "p",
        text: "The cut-off is a choice, like a setting, so it must not be chosen using the test data. But using the model\u2019s probabilities on its own training rows is no good either: it has seen those rows, so it is overconfident about them. The answer, again, is cross-validation:",
      },
      {
        type: "code",
        code: `from sklearn.model_selection import cross_val_predict

# A probability for every training row, each from a model that did NOT learn from that row
oof = cross_val_predict(pipe, X_train, y_train, cv=cv, method="predict_proba")[:, 1]

# The highest cut-off that still flags at least 80% of the 1s (you write this function in the tasks)
t = threshold_for_sensitivity(y_train, oof, 0.80)    # 0.455 in our example`,
        caption: "oof stands for out-of-fold: each row\u2019s probability comes from the round of cross-validation in which that row was held back.",
      },
      {
        type: "p",
        text: "These probabilities are realistic, because each comes from a model that never saw that row. Using the overconfident in-sample probabilities would have put the cut-off at 0.504 instead of 0.455.",
      },
      {
        type: "h2",
        text: "The final check, done once",
      },
      {
        type: "p",
        text: "Now, with the model trained and the cut-off fixed, check both on the test data, for the first and only time:",
      },
      {
        type: "table",
        caption: "Logistic regression on the test rows of our example file (the 150 latest admissions).",
        headers: ["Cut-off", "Sensitivity", "Specificity", "PPV", "NPV"],
        rows: [
          ["0.5 (the default)", "0.763", "0.879", "0.804", "0.851"],
          ["0.455 (chosen to catch 80%)", "0.797", "0.879", "0.810", "0.870"],
        ],
      },
      {
        type: "p",
        text: "The chosen cut-off was aimed at catching 80% of the 1s, and on the later, unseen rows it caught 79.7%. A small gap like that is normal. A large gap would suggest that the newer rows behave differently from the older ones, and would be worth writing down.",
      },
      {
        type: "p",
        text: "The two scores from page 05 that judge the probabilities themselves do not depend on the cut-off at all: ROC AUC is 0.907 and the Brier score is 0.12, whichever cut-off you choose.",
      },
      {
        type: "p",
        text: "If you later want a single object that predicts with your own cut-off, scikit-learn 1.5 and newer has `FixedThresholdClassifier(pipe, threshold=t)`, and `TunedThresholdClassifierCV` can search for a cut-off by itself. Writing the rule yourself first makes those easy to understand.",
      },
      {
        type: "h2",
        text: "Save the model for later use",
      },
      {
        type: "p",
        text: "A trained model lives in your computer\u2019s memory and disappears when Python closes. To use it later, or in another program, save it to a file with **joblib**. Save the cut-off and the list of columns with it, because the model alone is not enough to make a decision:",
      },
      {
        type: "code",
        code: `import joblib

# Save: the trained pipeline, the cut-off, and the column list, together in one file
bundle = {"model": pipe, "threshold": t, "features": FEATURES}
joblib.dump(bundle, "hour6.joblib")

# Later, possibly in a different program: load the file and score new rows
bundle = joblib.load("hour6.joblib")
p = bundle["model"].predict_proba(new_rows[bundle["features"]])[:, 1]
alarm = p >= bundle["threshold"]     # True means raise the alarm`,
      },
      {
        type: "ul",
        items: [
          "**Pick columns by name**, with the saved list. A new file may have its columns in a different order, or extra ones.",
          "**The pipeline brings its own preparation.** A blank cell or a category it has never seen is handled the same way as in training.",
          "**Keep the cut-off with the model.** Without it, the model gives probabilities but cannot make a decision.",
          "**Use the same scikit-learn version** to load the file as the one that saved it, and only load files from a source you trust. Loading a joblib file can run code, so a file from a stranger is not safe to open.",
        ],
      },
      {
        type: "callout",
        tone: "practice",
        title: "Coming up in the tasks",
        text: "This is the last concept page. Next comes the knowledge check, then the tasks in order. The last two tasks use this page: **From probability to alarm** picks the cut-off, and **Ship the hour-6 score** puts every step together. The ward note comes at the very end.",
      },
    ],
  },
];

export function conceptBySlug(slug: string): Concept | undefined {
  return concepts.find((concept) => concept.slug === slug);
}

export function conceptNeighbors(slug: string): { previous?: Concept; next?: Concept } {
  const index = concepts.findIndex((concept) => concept.slug === slug);
  if (index < 0) return {};
  return {
    previous: index > 0 ? concepts[index - 1] : undefined,
    next: index < concepts.length - 1 ? concepts[index + 1] : undefined,
  };
}
