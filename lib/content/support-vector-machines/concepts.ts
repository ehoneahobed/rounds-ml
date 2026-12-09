import type { Concept } from "@/lib/content/types";

/**
 * Support-vector-machine concepts in teaching order.
 * Assumes the earlier modules: the linear score and gradient descent (linear and logistic regression),
 * thresholds and clinical metrics (logistic regression), leakage and time splits (decision trees),
 * and the scikit-learn fit / predict / Pipeline habits. Each page adds one main idea and ends with a Pause.
 */
export const concepts: Concept[] = [
  // ---------------------------------------------------------------------------
  {
    slug: "drawing-a-line",
    number: "01",
    title: "Drawing a line between two groups",
    minutes: 12,
    summary: "No maths yet: picture every example as a dot and look for a straight line with one group on each side.",
    blocks: [
      {
        type: "p",
        text: "This module teaches one model, the support vector machine, usually shortened to **SVM**. Before any formula, here is the whole idea as a picture you can hold in your head. You have a table of examples, each one labelled yes or no. An SVM tries to draw a straight line that keeps the yes examples on one side and the no examples on the other, and it is fussy about where exactly that line goes.",
      },
      {
        type: "callout",
        tone: "note",
        title: "What you already know from earlier modules",
        text: "A table has rows (examples) and columns (features). A label is the answer column you want to predict, here 1 for yes and 0 for no. A classifier is a model that predicts a label. You split rows into training rows the model learns from and test rows you score it on. scikit-learn models all use `fit` and `predict`. None of that changes here.",
      },
      {
        type: "h2",
        text: "Every row is a dot",
      },
      {
        type: "p",
        text: "Take two columns and draw them as the two axes of a graph. Each row becomes one dot. In this module’s project the rows are hospital admissions, the columns are measurements taken six hours after arrival (the hour-6 table), and the label says whether the patient got worse later. The same picture works for an email inbox (number of links, number of exclamation marks, spam or not) or a bank (transaction size, distance from home, fraud or not).",
      },
      {
        type: "table",
        caption: "Eight teaching admissions. Lactate is a blood test in mmol/L where higher is often a warning sign. Deteriorated = 1 means the patient got worse.",
        headers: ["Patient", "Lactate", "Age", "Deteriorated"],
        rows: [
          ["A", "0.9", "42", "0"],
          ["B", "1.1", "55", "0"],
          ["C", "1.4", "48", "0"],
          ["D", "1.6", "61", "0"],
          ["E", "2.2", "70", "1"],
          ["F", "2.5", "66", "1"],
          ["G", "2.8", "74", "1"],
          ["H", "3.1", "58", "1"],
        ],
      },
      {
        type: "p",
        text: "Imagine lactate running left to right and age running bottom to top. The four 0 patients sit in the lower left. The four 1 patients sit further right and a little higher. You could lay a ruler between the two clouds of dots, and the ruler would separate them.",
      },
      {
        type: "h2",
        text: "Many lines work. Which one do you keep?",
      },
      {
        type: "p",
        text: "Once you can fit one ruler between the groups, you can usually fit many. You could put it almost touching patient D, or almost touching patient E, or somewhere in the middle. All of them get every training row right. They will not all do equally well on next week’s patients.",
      },
      {
        type: "ul",
        items: [
          "A line that almost touches D says: anyone a hair to the right of D is at risk. The next low-risk patient with a slightly higher lactate than D gets a false alarm.",
          "A line that almost touches E makes the opposite mistake: the next patient a hair to the left of E is missed.",
          "A line through the middle of the empty space leaves room for error on both sides. Small differences in next week’s patients are less likely to land on the wrong side.",
        ],
      },
      {
        type: "p",
        text: "That last line is what an SVM chooses: the line that stays as far as possible from both groups. The next page gives that empty space its name and shows which dots decide where it is.",
      },
      {
        type: "callout",
        tone: "note",
        title: "Line, plane, hyperplane",
        text: "With two columns the boundary is a line on a flat page. With three columns it is a flat sheet (a plane) in 3D space. With twelve columns it is the twelve-dimensional version of a flat sheet, which mathematicians call a **hyperplane**. You cannot picture twelve dimensions, and nobody can. Picture two, and trust that the arithmetic works the same way.",
      },
      {
        type: "reveal",
        title: "Pause",
        prompt: "Two lines both separate the eight patients. Line 1 passes 0.05 lactate units from patient D. Line 2 passes 0.3 units from D and 0.3 units from E. Which would you rather ship, and why?",
        answer: "Line 2. Both are perfect on the training rows, but Line 1 leaves almost no room on the D side, so a new low-risk patient only slightly different from D could fall on the wrong side. Line 2 keeps equal, larger room on both sides. Preferring the line with the most room is the whole idea of an SVM.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: "widest-street",
    number: "02",
    title: "The widest street: margin and support vectors",
    minutes: 14,
    summary: "The SVM keeps the line with the widest empty band around it, and only the dots on the edge of that band decide where it goes.",
    blocks: [
      {
        type: "p",
        text: "Picture the boundary as the painted centre line of a street. The street spreads out equally on both sides of it, and it is not allowed to run over any training dot. The SVM makes this street as wide as possible. Everything on this page is about that street.",
      },
      {
        type: "callout",
        tone: "note",
        title: "What you already know from earlier modules",
        text: "From the decision-tree module: a threshold such as `lactate <= 2.5` splits one column into two sides, and a sensible threshold sits halfway between two neighbouring values. From page 01: an SVM prefers the boundary that stays far from both groups.",
      },
      {
        type: "h2",
        text: "The margin",
      },
      {
        type: "p",
        text: "The **margin** is the empty band around the boundary: the street. Its width is the distance from one curb to the other. A wider margin means the model has more room for error before a new patient lands on the wrong side.",
      },
      {
        type: "p",
        text: "Start with one column so you can see it on a number line. Five patients, lactate only. Three did not deteriorate: 1.2, 1.6 and 2.0. Two did: 3.0 and 3.6.",
      },
      {
        type: "table",
        caption: "Five patients, one column. -1 and +1 are how SVMs write no and yes; page 03 explains why.",
        headers: ["Patient", "Lactate", "Deteriorated", "SVM label"],
        rows: [
          ["P1", "1.2", "0", "-1"],
          ["P2", "1.6", "0", "-1"],
          ["P3", "2.0", "0", "-1"],
          ["P4", "3.0", "1", "+1"],
          ["P5", "3.6", "1", "+1"],
        ],
      },
      {
        type: "p",
        text: "The empty stretch between the two groups runs from 2.0 to 3.0. The widest street that fits is that whole stretch, so the margin is 3.0 − 2.0 = 1.0 lactate units wide, and the boundary is its middle, 2.5.",
      },
      {
        type: "p",
        text: "Compare a boundary at 2.2. It also separates the groups, but its street can only spread 0.2 units each way before it hits patient P3 at 2.0. Its margin is 0.4 wide, much narrower than 1.0. The SVM rejects it.",
      },
      {
        type: "h2",
        text: "Support vectors",
      },
      {
        type: "p",
        text: "Look at which patients touch the curbs: P3 at 2.0 and P4 at 3.0. These are the **support vectors**: the training rows that sit right on the edge of the margin (or, later, inside it). They hold the street in place, the way tent poles hold up a tent. The word vector here just means a row of numbers, one per column.",
      },
      {
        type: "ul",
        items: [
          "Delete P1, P2 or P5 and the street does not move. They are far from the boundary and do not affect it.",
          "Move P3 or P4 and the street moves with them.",
          "This is unusual. In linear regression every row pulls on the fitted line. In an SVM only the support vectors matter once training is done.",
        ],
      },
      {
        type: "p",
        text: "Try it before reading on. The margin lab draws this street for you: drag a point that is far away and nothing moves; drag a point on a curb and the whole street follows it.",
      },
      { type: "lab" },
      {
        type: "callout",
        tone: "practice",
        title: "Why this matters in practice",
        text: "Because only the support vectors matter, a kernel SVM (scikit-learn's `SVC`, which you meet on page 07) keeps just those rows and uses them to score new patients. Its size depends on how many support vectors it has, not on how many training rows you had. A purely linear SVM such as `LinearSVC` is different: it keeps only its learned weights, one number per column plus one extra number (page 03 shows what they are), and no training rows at all. Either way, it also means a single mislabelled row sitting near the boundary can move the whole model, which is the problem page 04 deals with.",
      },
      {
        type: "reveal",
        title: "Pause",
        prompt: "Remove patient P4 (lactate 3.0). Where is the new boundary, how wide is the margin, and which rows are now the support vectors?",
        answer: "The nearest yes patient is now P5 at 3.6, so the empty stretch runs from 2.0 to 3.6. The margin is 3.6 − 2.0 = 1.6 wide, the boundary is the middle, 2.8, and the support vectors are P3 (2.0) and P5 (3.6). Removing a support vector moved the line. Removing P1 or P2 would not have.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: "score-and-side",
    number: "03",
    title: "The score w·x + b and which side a point falls",
    minutes: 18,
    summary: "An SVM gives each row a score from weights and an offset. The sign says the side; the size says how clearly the row sits on that side.",
    blocks: [
      {
        type: "p",
        text: "Pictures stop working once you have twelve columns. The SVM needs a number it can compute for any row that says which side of the street the row is on. That number is the score.",
      },
      {
        type: "callout",
        tone: "note",
        title: "What you already know from earlier modules",
        text: "From linear and logistic regression: a weight is a number multiplied by a column, the bias (here called the offset) is a number added at the end, and the linear score is the weighted sum `w1*x1 + w2*x2 + ... + b`. An SVM uses exactly the same score. What changes is how the weights are chosen and how the score is read.",
      },
      {
        type: "h2",
        text: "The score",
      },
      {
        type: "p",
        text: "The SVM learns one weight per column, collected in a list \\(w\\), and one offset \\(b\\). For a row \\(x\\), it multiplies each column by its weight, adds the products, and adds \\(b\\). That multiply-and-add is called the **dot product**, written \\(w \\cdot x\\). The score is",
      },
      {
        type: "math",
        latex: "f(x) = w \\cdot x + b = w_1 x_1 + w_2 x_2 + \\cdots + w_p x_p + b.",
      },
      {
        type: "ul",
        items: [
          "\\(f(x) > 0\\): the yes side. Predict deterioration.",
          "\\(f(x) < 0\\): the no side.",
          "\\(f(x) = 0\\): exactly on the boundary (the centre line of the street).",
          "\\(f(x) = +1\\) and \\(f(x) = -1\\): exactly on the two curbs.",
        ],
      },
      {
        type: "p",
        text: "This is why SVMs write the labels as \\(y = +1\\) for yes and \\(y = -1\\) for no instead of 1 and 0. Then one check covers both groups: a row is on its own side, outside the street, when \\(y \\cdot f(x) \\ge 1\\).",
      },
      {
        type: "p",
        text: "That product \\(y \\cdot f(x)\\) is used so often that it has a name: the **functional margin** of a row. Positive means the row is on its own side; negative means it is on the wrong side; exactly 1 means it sits on its curb. The SVM sets its weights so that the rows on the curbs land exactly on 1; that is just a choice of units, and every SVM book uses it. On this page the street is perfectly clean (a **hard margin**), so the support vectors are exactly the rows at 1. Once the soft margin (page 04) lets some rows into the street, every row with a functional margin of 1 or less is a support vector: on a curb, inside the street, or on the wrong side.",
      },
      {
        type: "h2",
        text: "Worked by hand on one column",
      },
      {
        type: "p",
        text: "From page 02 the curbs are at lactate 2.0 and 3.0. With one column the score is \\(f(x) = w x + b\\). Put the curbs where the score is −1 and +1: \\(w \\cdot 2.0 + b = -1\\) and \\(w \\cdot 3.0 + b = +1\\). Subtract the first from the second: \\(w \\cdot 1.0 = 2\\), so \\(w = 2\\). Then \\(2 \\cdot 2.0 + b = -1\\) gives \\(b = -5\\). The model is \\(f(x) = 2x - 5\\).",
      },
      {
        type: "table",
        caption: "Scores for the five patients with f(x) = 2x − 5. y·f(x) ≥ 1 means on the right side and outside the street.",
        headers: ["Patient", "Lactate x", "y", "f(x) = 2x − 5", "y · f(x)", "Where it sits"],
        rows: [
          ["P1", "1.2", "-1", "-2.6", "2.6", "no side, well clear"],
          ["P2", "1.6", "-1", "-1.8", "1.8", "no side, clear"],
          ["P3", "2.0", "-1", "-1.0", "1.0", "on the no curb (support vector)"],
          ["P4", "3.0", "+1", "+1.0", "1.0", "on the yes curb (support vector)"],
          ["P5", "3.6", "+1", "+2.2", "2.2", "yes side, clear"],
        ],
      },
      {
        type: "p",
        text: "The score itself is not a distance. It is a **decision score**: a number whose sign gives the side and whose size grows as the row moves away from the boundary. For a straight-line SVM you can turn it into a true distance by dividing by the length of the weights: distance = \\(|f(x)| / |w|\\). For P5, \\(2.2 / 2 = 1.1\\), and indeed 3.6 − 2.5 = 1.1 lactate units. The functional margin divided by the length of the weights, \\(y \\cdot f(x) / \\lVert w \\rVert\\), is called the **geometric margin**: the true distance from the boundary, positive on the row's own side. (\\(\\lVert w \\rVert\\), the length of the weights, is explained just below.) Without that division the score is in no unit at all. A bigger score is a rough sense of how sure the model is. It is not a probability (page 08).",
      },
      {
        type: "h2",
        text: "Margin width and what training minimizes",
      },
      {
        type: "p",
        text: "The two curbs are where \\(f = -1\\) and \\(f = +1\\). The distance between them is",
      },
      {
        type: "math",
        latex: "\\text{margin width} = \\frac{2}{\\lVert w \\rVert}.",
      },
      {
        type: "p",
        text: "\\(\\lVert w \\rVert\\) is the length of the weight list: square each weight, add them, take the square root. With one weight of 2 it is 2, and \\(2/2 = 1.0\\), the street width from page 02. Small weights mean a wide street. So when every row can be separated, the SVM solves",
      },
      {
        type: "math",
        latex: "\\min_{w,\\,b} \\; \\tfrac{1}{2} \\lVert w \\rVert^2 \\quad \\text{subject to} \\quad y_i \\, (w \\cdot x_i + b) \\ge 1 \\text{ for every training row } i.",
      },
      {
        type: "p",
        text: "In words: make the weights as small as possible (widest street) while every training row stays on its own side and outside the street. This is called the **hard-margin** SVM, hard because no row may break the rule.",
      },
      {
        type: "h2",
        text: "Two columns by hand",
      },
      {
        type: "p",
        text: "Suppose a trained SVM on lactate and age has \\(w = (1.5,\\; 0.04)\\) and \\(b = -6\\). For a patient with lactate 3.0 and age 60: \\(1.5 \\times 3.0 + 0.04 \\times 60 - 6 = 4.5 + 2.4 - 6 = 0.9\\). Positive, so the yes side, but below 1, so inside the street.",
      },
      {
        type: "reveal",
        title: "Pause",
        prompt: "Same model, \\(f = 1.5 \\cdot \\text{lactate} + 0.04 \\cdot \\text{age} - 6\\). Score patient Q (lactate 2.6, age 40) and patient R (lactate 2.2, age 85). Which side is each on, and is either inside the street?",
        answer: "Q: \\(3.9 + 1.6 - 6 = -0.5\\). Negative, so the no side, and inside the street because \\(|{-0.5}| < 1\\). R: \\(3.3 + 3.4 - 6 = 0.7\\). Positive, so the yes side, also inside the street. R has a lower lactate than Q but is flagged because of age. A slanted boundary can trade one column against another in a single cut, which a tree can only approximate with a staircase of questions.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Practise it",
        text: "Task 0 (Which side of the boundary?) codes this score and its sign. Task 1 (Margin and support vectors) codes the functional margin, the geometric margin, and finds the rows sitting on a curb.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: "soft-margin",
    number: "04",
    title: "When groups overlap: soft margin, hinge loss and C",
    minutes: 20,
    summary: "Real data overlaps. The SVM lets some rows break the rule, charges each one with the hinge loss, and C sets the price.",
    blocks: [
      {
        type: "p",
        text: "On a real ward, some low-lactate patients get worse and some high-lactate patients are fine. No straight line separates them, so the hard-margin rule from page 03 has no answer at all. The fix is to let rows break the rule and charge a penalty for each one.",
      },
      {
        type: "callout",
        tone: "note",
        title: "What you already know from earlier modules",
        text: "A loss is a number that says how wrong the model is on one row; training makes the total loss small (linear regression used squared error, logistic regression used log loss). Regularization adds a penalty on large weights so the model does not overfit, and ridge in the linear-regression module had a knob for how strong that penalty is. Overfitting means memorizing training rows and doing worse on new ones.",
      },
      {
        type: "h2",
        text: "Overlapping data",
      },
      {
        type: "p",
        text: "Add two patients to the five from page 02: one at lactate 2.4 who deteriorated, and one at 2.6 who did not. Now a yes sits to the left of a no. Any single cut gets at least one of them wrong.",
      },
      {
        type: "table",
        caption: "Seven patients. The two new rows overlap.",
        headers: ["Lactate", "1.2", "1.6", "2.0", "2.4", "2.6", "3.0", "3.6"],
        rows: [["y", "-1", "-1", "-1", "+1", "-1", "+1", "+1"]],
      },
      {
        type: "h2",
        text: "The hinge loss",
      },
      {
        type: "p",
        text: "The **hinge loss** is the penalty for one row. It is zero when the row is on its own side and outside the street, and grows in a straight line as the row moves into the street and across the boundary:",
      },
      {
        type: "math",
        latex: "\\ell_i = \\max\\bigl(0,\\; 1 - y_i \\, f(x_i)\\bigr).",
      },
      {
        type: "ul",
        items: [
          "On the right side, outside the street (\\(y f \\ge 1\\)): loss 0.",
          "On the right side, inside the street (\\(0 < y f < 1\\)): loss between 0 and 1.",
          "On the wrong side (\\(y f < 0\\)): loss above 1, and bigger the further across.",
        ],
      },
      {
        type: "p",
        text: "It is called a hinge because its graph is flat at zero and then bends into a straight slope, like a door hinge. Worked: keep \\(f(x) = 2x - 5\\). The yes patient at 2.4 has \\(f = -0.2\\), so \\(y f = -0.2\\) and loss \\(1 - (-0.2) = 1.2\\). The no patient at 2.6 has \\(f = 0.2\\), \\(y = -1\\), so \\(y f = -0.2\\) and loss 1.2. Every other patient has loss 0. Total hinge loss: 2.4.",
      },
      {
        type: "h2",
        text: "C: the price of a violation",
      },
      {
        type: "p",
        text: "The **soft-margin** SVM balances a wide street against the total hinge loss:",
      },
      {
        type: "math",
        latex: "\\min_{w,\\,b} \\; \\underbrace{\\tfrac{1}{2} \\lVert w \\rVert^2}_{\\text{narrow street costs}} \\; + \\; C \\underbrace{\\sum_i \\ell_i}_{\\text{violations cost}}.",
      },
      {
        type: "p",
        text: "**C** is a number you choose before training. It says how much each unit of hinge loss costs compared with a narrow street. It is a hyperparameter: a setting you pick, not a weight the model learns.",
      },
      {
        type: "table",
        caption: "Two candidate models on the seven patients. Both put the boundary at 2.5. Model B has a street twice as wide (edges 1.5 and 3.5).",
        headers: ["", "Model A: f = 2x − 5", "Model B: f = x − 2.5"],
        rows: [
          ["Street width 2/‖w‖", "1.0", "2.0"],
          ["½‖w‖²", "2.0", "0.5"],
          ["Hinge losses (1.6, 2.0, 2.4, 2.6, 3.0)", "0, 0, 1.2, 1.2, 0", "0.1, 0.5, 1.1, 1.1, 0.5"],
          ["Total hinge loss", "2.4", "3.3"],
          ["Objective with C = 1", "2.0 + 2.4 = 4.4", "0.5 + 3.3 = **3.8** (wins)"],
          ["Objective with C = 10", "2.0 + 24 = **26** (wins)", "0.5 + 33 = 33.5"],
        ],
      },
      {
        type: "ul",
        items: [
          "Small C: violations are cheap, so the SVM prefers a wide street and tolerates rows inside it. Smoother, simpler model. Too small and it underfits.",
          "Large C: violations are expensive, so the SVM narrows the street to get training rows right. Too large and it overfits, bending to every odd patient.",
          "C plays the role that tree depth played for trees and that the ridge penalty played for linear regression, pointing the other way: a bigger C means less regularization.",
        ],
      },
      {
        type: "p",
        text: "The margin lab has a C slider. Drag one point across into the other group, then move C from small to large and watch the street narrow to squeeze around it.",
      },
      { type: "lab" },
      {
        type: "callout",
        tone: "practice",
        title: "Support vectors in the soft margin",
        text: "With a soft margin, every row on a curb, inside the street, or on the wrong side counts as a support vector, because all of them have a nonzero pull on the answer. Small C makes the street wide, so many rows end up inside it and become support vectors. In scikit-learn, `model.n_support_` shows how many there are per class.",
      },
      {
        type: "reveal",
        title: "Pause",
        prompt: "Keep \\(f(x) = 2x - 5\\). Find the hinge loss for a patient at lactate 2.8 who deteriorated, one at 3.6 who deteriorated, and one at 1.2 who did not.",
        answer: "At 2.8: \\(f = 0.6\\), \\(y = +1\\), loss \\(1 - 0.6 = 0.4\\): right side, inside the street. At 3.6: \\(f = 2.2\\), loss \\(\\max(0, 1 - 2.2) = 0\\). At 1.2: \\(f = -2.6\\), \\(y = -1\\), \\(y f = 2.6\\), loss 0. Only rows near or across the boundary cost anything, which is why only they can move it.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Practise it",
        text: "Task 2 (Mistakes have a hinge) codes the hinge loss for one row and the whole soft-margin objective, \\(\\tfrac{1}{2}\\lVert w \\rVert^2 + C \\sum_i \\ell_i\\), for a table of rows.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: "how-it-learns",
    number: "05",
    title: "How the model learns: subgradient descent in plain steps",
    minutes: 18,
    summary: "The same downhill loop as linear and logistic regression, with one twist: only rows inside the street or on the wrong side push the weights.",
    blocks: [
      {
        type: "p",
        text: "Page 04 gave the SVM something to minimize. This page shows one way to minimize it by hand, with the same downhill steps you used to fit linear and logistic regression.",
      },
      {
        type: "callout",
        tone: "note",
        title: "What you already know from earlier modules",
        text: "Gradient descent: start with weights at 0, compute the gradient (which way the loss goes up, and how steeply), step a little the other way, repeat. The learning rate is the size of each step. One pass over all training rows is an epoch. You wrote this loop for linear and logistic regression.",
      },
      {
        type: "h2",
        text: "The kink and the subgradient",
      },
      {
        type: "p",
        text: "Gradient descent needs the slope of the loss. The hinge loss has a sharp corner at \\(y f = 1\\), where the slope jumps from 0 to a straight line. At a corner there is no single slope. A **subgradient** is any slope between the two sides of the corner, and stepping along one still goes downhill on average. In practice you pick a rule: a row counts as a violator when \\(y_i f(x_i) < 1\\), and otherwise it contributes nothing.",
      },
      {
        type: "h2",
        text: "The update, in plain steps",
      },
      {
        type: "ol",
        items: [
          "Score every training row: \\(f_i = w \\cdot x_i + b\\).",
          "Find the violators: rows with \\(y_i f_i < 1\\) (inside the street or on the wrong side).",
          "Weight gradient: start from \\(w\\) (the pull toward a wide street), then subtract \\(C \\cdot y_i \\cdot x_i\\) for each violator.",
          "Offset gradient: subtract \\(C \\cdot y_i\\) for each violator.",
          "Step: \\(w \\leftarrow w - \\eta \\cdot \\text{grad}_w\\) and \\(b \\leftarrow b - \\eta \\cdot \\text{grad}_b\\), where \\(\\eta\\) (eta) is the learning rate.",
          "Repeat until the numbers stop changing much.",
        ],
      },
      {
        type: "math",
        latex: "\\text{grad}_w = w - C \\sum_{i:\\, y_i f_i < 1} y_i x_i, \\qquad \\text{grad}_b = - C \\sum_{i:\\, y_i f_i < 1} y_i.",
      },
      {
        type: "h2",
        text: "One step by hand",
      },
      {
        type: "p",
        text: "The five patients from page 02 (lactate 1.2, 1.6, 2.0 with \\(y = -1\\); 3.0, 3.6 with \\(y = +1\\)). Start at \\(w = 0\\), \\(b = 0\\), with \\(C = 1\\) and \\(\\eta = 0.1\\).",
      },
      {
        type: "ul",
        items: [
          "Every score is 0, so every \\(y_i f_i = 0 < 1\\). All five rows are violators.",
          "\\(\\sum y_i x_i = (3.0 + 3.6) - (1.2 + 1.6 + 2.0) = 6.6 - 4.8 = 1.8\\). So \\(\\text{grad}_w = 0 - 1 \\times 1.8 = -1.8\\).",
          "\\(\\sum y_i = 2 - 3 = -1\\). So \\(\\text{grad}_b = -1 \\times (-1) = 1\\).",
          "Step: \\(w = 0 - 0.1 \\times (-1.8) = 0.18\\) and \\(b = 0 - 0.1 \\times 1 = -0.1\\).",
        ],
      },
      {
        type: "p",
        text: "The weight became positive, so higher lactate now pushes toward yes. Many more steps move it toward the \\(w = 2, b = -5\\) answer from page 03.",
      },
      {
        type: "code",
        caption: "The full loop in plain Python. With C = 10 it settles near w = 2, b = −5, wobbling a little because the step size never shrinks.",
        code: `xs = [1.2, 1.6, 2.0, 3.0, 3.6]
ys = [-1, -1, -1, 1, 1]
w, b = 0.0, 0.0
C, lr = 10.0, 0.001

for step in range(20000):
    grad_w, grad_b = w, 0.0          # the "wide street" pull
    for x, y in zip(xs, ys):
        if y * (w * x + b) < 1:      # inside the street or wrong side
            grad_w -= C * y * x
            grad_b -= C * y
    w -= lr * grad_w
    b -= lr * grad_b

print(round(w, 2), round(b, 2))`,
      },
      {
        type: "callout",
        tone: "practice",
        title: "What scikit-learn actually does",
        text: "Your loop is the idea. Libraries use faster, exact solvers. `SVC` uses libsvm, which solves an equivalent form of the problem by repeatedly adjusting two rows’ influence at a time. `LinearSVC` uses liblinear. `SGDClassifier(loss=\"hinge\")` is closest to your loop: stochastic gradient descent, one row or small batch at a time, which scales to very large tables. All three are minimizing the street-versus-violations trade from page 04.",
      },
      {
        type: "h2",
        text: "One row at a time: the version task 4 uses",
      },
      {
        type: "p",
        text: "The loop above looks at every row before taking one step. A common variant, **stochastic subgradient descent**, takes a small step after every single row instead. Stochastic just means random: the rows are visited in a shuffled order each epoch. Per row, the update is the same two pulls as before, split up:",
      },
      {
        type: "ol",
        items: [
          "Compute the row's functional margin \\(y (w \\cdot x + b)\\) with the current weights.",
          "Shrink every weight a little toward 0: \\(w_j \\leftarrow w_j - \\text{step} \\cdot w_j\\). This is the wide-street pull.",
          "If the margin from step 1 was below 1 (a violator), push toward this row: \\(w_j \\leftarrow w_j + \\text{step} \\cdot C \\cdot y \\cdot x_j\\) and \\(b \\leftarrow b + \\text{step} \\cdot C \\cdot y\\).",
        ],
      },
      {
        type: "p",
        text: "Two more details make the result repeatable and steady. A **seed** is a starting number for the random shuffler: the same seed gives the same shuffle every time, so two runs give identical weights. And the step shrinks as training goes on, for example \\(\\text{step} = \\eta / (1 + e)\\) in epoch \\(e\\) (counting from 0), so the wobble you saw with a fixed step dies down. Worked first row: \\(w = 0\\), \\(b = 0\\), \\(x = 2\\), \\(y = +1\\), \\(C = 1\\), step 0.1. The margin is 0, a violator. Shrinking 0 leaves 0, then \\(w = 0 + 0.1 \\times 1 \\times 1 \\times 2 = 0.2\\) and \\(b = 0.1\\).",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Practise it",
        text: "Task 4 (Train the separating line) asks you to write exactly this one-row-at-a-time loop, with a seeded shuffle and a shrinking step, and the checker compares your weights with the expected ones to many decimal places.",
      },
      {
        type: "reveal",
        title: "Pause",
        prompt: "Back to the all-rows version from “One step by hand”. After the first step, \\(w = 0.18\\) and \\(b = -0.1\\). Do the second step with the same \\(C = 1\\) and \\(\\eta = 0.1\\). Which rows are violators, and what are the new \\(w\\) and \\(b\\)?",
        answer: "Scores \\(0.18x - 0.1\\): 0.116, 0.188, 0.26, 0.44, 0.548. Multiply by \\(y\\): −0.116, −0.188, −0.26, 0.44, 0.548. All are below 1, so all five are still violators. \\(\\text{grad}_w = 0.18 - 1.8 = -1.62\\), so \\(w = 0.18 + 0.162 = 0.342\\). \\(\\text{grad}_b = 1\\), so \\(b = -0.1 - 0.1 = -0.2\\). Rows drop out of the sums one by one as they leave the street, and when only the support vectors are left pushing, the model has nearly arrived.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: "scaling",
    number: "06",
    title: "Why scaling matters, and why you fit the scaler on training rows only",
    minutes: 16,
    summary: "An SVM measures distance across columns, so units change the answer. Standardize every column with numbers learned from training rows only.",
    blocks: [
      {
        type: "p",
        text: "A decision tree does not care about units: a question compares values inside one column. An SVM measures distances that mix columns together (the street width, and on page 07 the similarity between rows). If one column is measured in big numbers, it drowns out the others.",
      },
      {
        type: "callout",
        tone: "note",
        title: "What you already know from earlier modules",
        text: "Standardizing (from linear regression and the scikit-learn module): subtract the column’s mean and divide by its standard deviation, so every column has mean 0 and spread 1. `StandardScaler` does it. Leakage (from the decision-tree module): letting information from test rows sneak into training makes test scores look better than real life.",
      },
      {
        type: "h2",
        text: "Units decide who is close",
      },
      {
        type: "p",
        text: "Three patients. A: lactate 1.0, age 60. B: lactate 4.0, age 61. C: lactate 1.1, age 70. Clinically, A and C look alike (normal lactate), and B is the worrying one. Distance here means the straight-line distance on the graph: the square root of the sum of squared differences.",
      },
      {
        type: "table",
        caption: "The same three patients measured two ways.",
        headers: ["", "Raw units", "Lactate ÷ 1, age ÷ 10"],
        rows: [
          ["A to B", "√(3.0² + 1²) = 3.2", "√(3.0² + 0.1²) = 3.0"],
          ["A to C", "√(0.1² + 10²) = 10.0", "√(0.1² + 1.0²) = 1.0"],
          ["Closest to A", "B (the high lactate)", "C (the similar patient)"],
        ],
      },
      {
        type: "p",
        text: "In raw units, ten years of age outweighs a fourfold rise in lactate, only because years are bigger numbers than mmol/L. Rescale and the picture matches clinical sense. An SVM trained on raw columns would effectively ignore lactate.",
      },
      {
        type: "h2",
        text: "Standardize, worked by hand",
      },
      {
        type: "p",
        text: "Training lactates: 1.0, 2.0, 3.0. Mean = 2.0. Standard deviation = \\(\\sqrt{((1-2)^2 + 0 + (3-2)^2)/3} = \\sqrt{2/3} \\approx 0.816\\). A training patient at 3.0 becomes \\((3.0 - 2.0)/0.816 \\approx 1.22\\). A test patient at 4.0 becomes \\((4.0 - 2.0)/0.816 \\approx 2.45\\), using the same training mean and spread.",
      },
      {
        type: "ul",
        items: [
          "Notice the division by 3, the number of rows, not by 2. Dividing by \\(n\\) gives the **population standard deviation**. Some calculators divide by \\(n - 1\\) instead (the sample standard deviation); `StandardScaler` and task 3 both divide by \\(n\\).",
          "If every training value in a column is the same, the spread is 0 and you cannot divide by it. The usual rule, and the one `StandardScaler` follows, is to use a spread of 1 for that column, so it becomes all zeros.",
        ],
      },
      {
        type: "h2",
        text: "Fit the scaler on training rows only",
      },
      {
        type: "p",
        text: "The mean and standard deviation are learned numbers, just like weights. If you compute them on all rows, including test rows, the test patients have shaped the preprocessing. Worked: fit on all four lactates 1.0, 2.0, 3.0, 4.0 and the mean becomes 2.5, the spread \\(\\sqrt{1.25} \\approx 1.12\\), and the test patient at 4.0 becomes \\((4.0 - 2.5)/1.12 \\approx 1.34\\) instead of 2.45. The test patient now looks less unusual than it really is, because it helped define normal. The effect is small on one row and real on a whole future slice.",
      },
      {
        type: "code",
        caption: "fit_transform on training rows, transform (no fit) on test rows. Better still, put the scaler in a Pipeline (page 09) so you cannot get this wrong.",
        code: `from sklearn.preprocessing import StandardScaler

scaler = StandardScaler()
X_train_s = scaler.fit_transform(X_train)   # learns mean and std from training rows
X_test_s = scaler.transform(X_test)         # reuses them; never refit on test`,
      },
      {
        type: "callout",
        tone: "warn",
        title: "Missing values and categories need a decision first",
        text: "An SVM needs a full table of numbers. A missing lactate is not a value it can place. Fill it with a rule learned on training rows, such as the training median (filling in is called **imputing**; scikit-learn's `SimpleImputer(strategy=\"median\")` does it), and consider a 0/1 column that says it was missing, because an unmeasured lactate at hour 6 is itself information. Turn text categories such as `sex` into 0/1 columns, one per category (**one-hot encoding**, `OneHotEncoder`). A `ColumnTransformer` from the scikit-learn module sends the number columns to one set of steps and the category columns to another. Keep identifiers like `hospital_id` out: the model would learn the hospital, not the patient.",
      },
      {
        type: "reveal",
        title: "Pause",
        prompt: "Training ages are 40, 50 and 60. What are the mean and standard deviation? What does a test patient aged 75 become after scaling?",
        answer: "Mean 50. Standard deviation \\(\\sqrt{(100 + 0 + 100)/3} = \\sqrt{66.7} \\approx 8.16\\). The test patient becomes \\((75 - 50)/8.16 \\approx 3.06\\): about three spreads above the training average, using numbers learned from training rows only.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Practise it",
        text: "Task 3 (Scale without leaking) builds this scaler by hand: fit the means and spreads on training rows, then reuse them on new rows. Task 6 (Build a scaled SVM pipeline) does the same job in scikit-learn, together with filling missing values and one-hot encoding.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: "kernels",
    number: "07",
    title: "Kernels: curved boundaries from a straight-line model",
    minutes: 22,
    summary: "Add a new column and a curve becomes a straight cut. The kernel trick does that without building the column, using similarity between rows. RBF and gamma set the reach.",
    blocks: [
      {
        type: "p",
        text: "Some risks are not a slope. Both a very low and a very high body temperature are bad signs. On a number line of temperatures, the sick patients sit on both ends and the healthy ones in the middle. No single cut separates them.",
      },
      {
        type: "callout",
        tone: "note",
        title: "What you already know from earlier modules",
        text: "Feature engineering: you can make new columns from old ones (a ratio, a square, a flag) before fitting. A linear model on new columns can draw shapes it could not draw on the old ones. And from pages 03–06: the SVM score, the margin, C, and scaling.",
      },
      {
        type: "h2",
        text: "The idea first: add a column",
      },
      {
        type: "p",
        text: "Make a new column: how far the temperature is from 37, squared, \\((t - 37)^2\\). Then 35.0 becomes 4.0, 36.8 becomes 0.04, 37.5 becomes 0.25, and 39.5 becomes 6.25. The two dangerous ends both have big values and the healthy middle has small ones. A straight cut at, say, 1.0 on the new column separates them. A straight line in the new space is a curve (two cuts) in the old one.",
      },
      {
        type: "p",
        text: "Mapping rows into a space with extra made-up columns is called a **feature map**. The catch is size. With twelve columns, the squares alone add 12 new columns and the products of every pair add another 66 (12 × 11 ÷ 2), so 78 extra columns, or 90 once you keep the original 12. Higher powers explode.",
      },
      {
        type: "h2",
        text: "The kernel trick",
      },
      {
        type: "p",
        text: "Here is the useful fact. When an SVM is trained and used, the columns only ever appear inside dot products between pairs of rows, which measure how similar two rows are. So you never need the new columns themselves. You need a function that returns the dot product the new columns would have given. That function is a **kernel**: a similarity score between two rows. Swapping a plain dot product for a kernel is the **kernel trick**.",
      },
      {
        type: "p",
        text: "With a kernel, the score of a new row becomes a weighted vote of the support vectors, each weighted by how similar it is to the new row:",
      },
      {
        type: "math",
        latex: "f(x) = \\sum_{i \\in \\text{support vectors}} \\alpha_i \\, y_i \\, k(x_i, x) + b.",
      },
      {
        type: "p",
        text: "\\(\\alpha_i\\) (alpha) is how much support vector \\(i\\) counts, learned during training, and \\(k\\) is the kernel. Rows that are not support vectors have \\(\\alpha_i = 0\\) and drop out.",
      },
      {
        type: "h2",
        text: "Polynomial kernel",
      },
      {
        type: "p",
        text: "\\(k(x, z) = (x \\cdot z + r)^d\\), where \\(d\\) is the degree and \\(r\\) a constant. Check with one column, \\(d = 2\\), \\(r = 1\\), \\(x = 2\\), \\(z = 3\\): the kernel gives \\((6 + 1)^2 = 49\\). The feature map it stands for is \\(\\varphi(x) = (x^2, \\sqrt{2}\\,x, 1)\\): \\(\\varphi(2) = (4, 2\\sqrt{2}, 1)\\) and \\(\\varphi(3) = (9, 3\\sqrt{2}, 1)\\), whose dot product is \\(36 + 12 + 1 = 49\\). Same answer, without building the columns. In scikit-learn (and in task 5) the constant \\(r\\) is called `coef0` and the degree is called `degree`.",
      },
      {
        type: "h2",
        text: "RBF kernel and gamma",
      },
      {
        type: "p",
        text: "The most common kernel, and scikit-learn’s default, is the radial basis function (**RBF**) kernel:",
      },
      {
        type: "math",
        latex: "k(x, z) = \\exp\\bigl(-\\gamma \\, \\lVert x - z \\rVert^2\\bigr).",
      },
      {
        type: "p",
        text: "It is 1 when two rows are identical and falls toward 0 as they move apart. **gamma** (\\(\\gamma\\)) sets how fast it falls: the reach of each support vector. Worked: two scaled rows \\(x = (1, 2)\\) and \\(z = (3, 1)\\) have squared distance \\(2^2 + 1^2 = 5\\). With \\(\\gamma = 0.1\\): \\(e^{-0.5} \\approx 0.61\\), still quite similar. With \\(\\gamma = 1\\): \\(e^{-5} \\approx 0.007\\), strangers.",
      },
      {
        type: "ul",
        items: [
          "Small gamma: each support vector reaches far. The boundary is smooth, close to a straight line. Too small and it underfits.",
          "Large gamma: each support vector only influences its close neighbours. The boundary can wrap tightly around single patients. That is a memorized ward, the same failure as a deep tree with leaves of two patients.",
          "`gamma=\"scale\"`, the scikit-learn default, uses 1 ÷ (number of columns × variance of the data). On 12 standardized columns that is about 1/12 ≈ 0.083. A sensible start, not a tuned value.",
          "C and gamma interact, so tune them together (page 09).",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "Scaling matters even more here",
        text: "The RBF kernel is built on distance between rows. Everything on page 06 applies twice over. An RBF SVM on unscaled columns is close to meaningless.",
      },
      {
        type: "h2",
        text: "The kernel matrix",
      },
      {
        type: "p",
        text: "During training a kernel SVM needs the similarity of every training row with every other. Laid out as a grid, row \\(i\\) and column \\(j\\) hold \\(k(x_i, x_j)\\). That grid is the **kernel matrix**. Worked with the plain dot product as the kernel: rows \\(1\\) and \\(2\\) against rows \\(3\\) and \\(4\\) give \\(\\begin{pmatrix} 3 & 4 \\\\ 6 & 8 \\end{pmatrix}\\). With \\(n\\) training rows the grid has \\(n \\times n\\) entries, which is why page 09 warns that kernel SVMs get slow on big tables.",
      },
      {
        type: "p",
        text: "Switch the margin lab to the RBF boundary and move gamma: small gamma gives a gentle curve, large gamma wraps a bubble around single points.",
      },
      { type: "lab" },
      {
        type: "reveal",
        title: "Pause",
        prompt: "Two scaled rows are a squared distance of 2 apart. Compute the RBF similarity with \\(\\gamma = 0.5\\) and with \\(\\gamma = 3\\). Which setting is more likely to overfit?",
        answer: "\\(\\gamma = 0.5\\): \\(e^{-1} \\approx 0.37\\). \\(\\gamma = 3\\): \\(e^{-6} \\approx 0.0025\\). With \\(\\gamma = 3\\), rows that are even moderately apart barely influence each other, so each support vector shapes only a tiny bubble around itself. That is the setting more likely to overfit.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Practise it",
        text: "Task 5 (Compare points through kernels) codes the linear, polynomial and RBF kernels and builds a kernel matrix. Task 7 (Tune C and gamma) searches for a good gamma in scikit-learn.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: "score-not-probability",
    number: "08",
    title: "A score is not a probability: calibration and thresholds",
    minutes: 20,
    summary: "The SVM gives a decision score, not a probability. Turn it into a probability with Platt scaling, check calibration, and pick the alarm threshold for the sensitivity you need.",
    blocks: [
      {
        type: "p",
        text: "Logistic regression handed you a probability. A forest averaged leaf frequencies into one. An SVM hands you \\(f(x)\\), a decision score: positive on the yes side, negative on the no side, bigger the more clearly a row sits on its side. (Only for a straight-line SVM, and only after dividing by \\(|w|\\) as on page 03, is it a distance; with an RBF kernel the boundary is not a line in your columns, so there is no simple distance to read off.) A score of 1.4 is not a 1.4% risk, and it is not a 14% risk. It is not a probability at all.",
      },
      {
        type: "callout",
        tone: "note",
        title: "What you already know from earlier modules",
        text: "From logistic regression: the sigmoid \\(\\sigma(z) = 1/(1 + e^{-z})\\) squeezes any number into 0 to 1. A threshold turns a score into an alarm. Sensitivity is the share of patients who really deteriorated that the alarm catches. Specificity is the share of patients who were fine that the alarm leaves alone. The Brier score is the average of (predicted probability − actual 0/1)², lower is better.",
      },
      {
        type: "h2",
        text: "Platt scaling: a sigmoid on top of the score",
      },
      {
        type: "p",
        text: "**Platt scaling** fits a small logistic regression that takes the SVM score as its only input: \\(p = \\sigma(a \\cdot f(x) + c)\\). The two numbers \\(a\\) and \\(c\\) are learned on scores the SVM did not train on, so they are honest. Worked, with \\(a = 1.5\\) and \\(c = -0.5\\):",
      },
      {
        type: "table",
        caption: "Platt scaling with a = 1.5, c = −0.5.",
        headers: ["SVM score f", "a·f + c", "Probability"],
        rows: [
          ["−1.0", "−2.0", "0.12"],
          ["0.0", "−0.5", "0.38"],
          ["1.0", "1.0", "0.73"],
          ["2.0", "2.5", "0.92"],
        ],
      },
      {
        type: "p",
        text: "Notice the row with score 0. The SVM says it is exactly on the boundary, yet the probability is 0.38, not 0.5. The SVM's own `predict` would still call this patient positive, so if you mix the raw score and the probability, the two can disagree near the boundary.",
      },
      {
        type: "p",
        text: "In scikit-learn, do Platt scaling with `CalibratedClassifierCV(SVC(), method=\"sigmoid\", ensemble=False)`. In plain steps: it splits the training rows into 5 folds; for each fold it trains an SVM on the other four and scores the held-out fold, so every training row gets an honest score; it fits \\(a\\) and \\(c\\) on those scores; then it trains one final SVM on all training rows. That is 5 + 1 = 6 SVM fits instead of 1, so expect training to take roughly six times longer.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "Older tutorials use SVC(probability=True)",
        text: "You will see `SVC(probability=True)` in older code and blog posts. It still works: it runs the same Platt scaling, hidden inside the SVC, using its own internal cross-validation. This module teaches `CalibratedClassifierCV(..., ensemble=False)` instead because it does the same job in the open, you choose the method and the folds, and it works with any classifier, not only SVC.",
      },
      {
        type: "h2",
        text: "Calibration",
      },
      {
        type: "p",
        text: "A model is **calibrated** when its probabilities mean what they say: among all patients it gives 30%, about 30% really deteriorate. Check it by grouping test patients by predicted probability and comparing with what happened. Worked: 200 patients got about 0.30. If 58 of them deteriorated (0.29), the model is calibrated there. If only 30 did (0.15), it is overconfident, and a clinician reading 30% would be misled.",
      },
      {
        type: "code",
        caption: "Platt scaling the recommended way, then a quick calibration check on held-out test rows. svm_pipeline is Pipeline(StandardScaler, SVC) from page 09.",
        code: `from sklearn.calibration import CalibratedClassifierCV, calibration_curve
from sklearn.metrics import brier_score_loss

calibrated = CalibratedClassifierCV(
    svm_pipeline, method="sigmoid", cv=5, ensemble=False
)
calibrated.fit(X_train, y_train)
p_test = calibrated.predict_proba(X_test)[:, 1]

print(brier_score_loss(y_test, p_test))
frac_true, mean_pred = calibration_curve(y_test, p_test, n_bins=5)`,
      },
      {
        type: "h2",
        text: "Choosing a threshold for sensitivity",
      },
      {
        type: "p",
        text: "You do not need a probability to set an alarm. You can threshold the raw score. The rule from the logistic-regression module still holds: choose the threshold on training (or validation) rows, freeze it, then look at the test rows.",
      },
      {
        type: "p",
        text: "Worked: target sensitivity 0.80. The five training patients who deteriorated have scores 2.1, 1.4, 0.9, 0.3, −0.4. To catch 4 of 5 (0.80), the threshold must be at most 0.3, so take 0.3 and alarm when \\(f(x) \\ge 0.3\\). The six who were fine scored −2.0, −1.5, −1.1, −0.6, 0.1, 0.5. Only 0.5 is at or above 0.3, so one false alarm, and specificity is 5/6 ≈ 0.83.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Which threshold scale?",
        text: "If you threshold `decision_function` output, the threshold lives on the score scale (any real number). If you threshold calibrated probabilities, it lives between 0 and 1. Pick one, write it down with the model, and never mix them.",
      },
      {
        type: "reveal",
        title: "Pause",
        prompt: "Same scores as above. What threshold gives sensitivity 1.0 (catch all five), and what is the specificity then?",
        answer: "To catch the patient at −0.4, the threshold must be −0.4 or lower; take −0.4. The fine patients at or above −0.4 are 0.1 and 0.5, so two false alarms. Specificity is 4/6 ≈ 0.67. Catching everyone cost an extra false alarm, the usual trade.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Practise it",
        text: "Task 9 (Turn scores into probabilities) wraps the SVM in `CalibratedClassifierCV` and codes the threshold rule from the worked example: try each observed value as a threshold, from highest to lowest, and keep the first (highest) one that still catches the target share of positives.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: "engineers-checklist",
    number: "09",
    title: "The engineer’s checklist: pipelines, tuning, imbalance and cost",
    minutes: 25,
    summary: "Pipeline(StandardScaler, SVC), GridSearchCV over C and gamma, class_weight for rare events, LinearSVC versus SVC, training cost, multiclass and SVR.",
    blocks: [
      {
        type: "p",
        text: "You now know what an SVM does. This page is what you do with one at work. Each section is one habit.",
      },
      {
        type: "callout",
        tone: "note",
        title: "What you already know from earlier modules",
        text: "From the scikit-learn module: `Pipeline` chains steps so `fit` runs them in order; cross-validation splits training rows into folds and scores each; `GridSearchCV` tries every combination of settings with cross-validation; class imbalance means one label is rare. From this module: C (page 04), scaling (page 06), gamma (page 07), thresholds (page 08).",
      },
      {
        type: "h2",
        text: "1. Always a Pipeline",
      },
      {
        type: "code",
        caption: "The scaler lives inside the pipeline, so every fit (including each cross-validation fold) learns the mean and spread from its own training rows only.",
        code: `from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

svm_pipeline = Pipeline([
    ("scale", StandardScaler()),
    ("svc", SVC(kernel="rbf", C=1.0, gamma="scale", class_weight="balanced")),
])
svm_pipeline.fit(X_train, y_train)
scores = svm_pipeline.decision_function(X_test)   # decision score, not a probability`,
      },
      {
        type: "h2",
        text: "2. Tune C and gamma together",
      },
      {
        type: "p",
        text: "Search on a log scale (each value ten times the last), because the right C might be 0.1 or 100. Worked cost: 4 values of C × 4 values of gamma = 16 combinations; with 5 folds that is 80 fits, plus one final refit on all training rows.",
      },
      {
        type: "code",
        caption: "Step names prefix the parameters: svc__C means the C of the step called svc.",
        code: `from sklearn.model_selection import GridSearchCV

param_grid = {
    "svc__C": [0.1, 1, 10, 100],
    "svc__gamma": [0.001, 0.01, 0.1, 1],
}
search = GridSearchCV(svm_pipeline, param_grid, cv=5, scoring="roc_auc")
search.fit(X_train, y_train)
print(search.best_params_, search.best_score_)`,
      },
      {
        type: "p",
        text: "If the best value sits on the edge of the grid (C = 100 or gamma = 0.001), the real best may be beyond it. Extend the grid that way and search again.",
      },
      {
        type: "h2",
        text: "3. class_weight for rare events",
      },
      {
        type: "p",
        text: "If 1 patient in 20 deteriorates, the cheapest street is often one that ignores the rare class. `class_weight=\"balanced\"` multiplies C for each class by \\(n / (2 \\times n_{\\text{class}})\\), so a violation by the rare class costs more. Worked: 1,000 rows, 50 positives. Positive weight = 1000 / (2 × 50) = 10. Negative weight = 1000 / (2 × 950) ≈ 0.53. One missed deterioration now costs about as much as nineteen false alarms.",
      },
      {
        type: "h2",
        text: "4. LinearSVC or SVC",
      },
      {
        type: "ul",
        items: [
          "`LinearSVC`: straight boundary only, but fast on many rows and many columns (text with thousands of word columns, for example). Its default loss is the squared hinge, so its weights will not exactly match `SVC(kernel=\"linear\")`.",
          "`SVC`: any kernel. The right choice for curved boundaries on small to medium tables.",
          "Rule of thumb: try `LinearSVC` first. Move to RBF `SVC` only if it beats the linear model on validation by an amount that matters.",
        ],
      },
      {
        type: "h2",
        text: "5. Training cost on big data",
      },
      {
        type: "p",
        text: "A kernel SVM compares rows with each other, so its training time grows roughly between \\(n^2\\) and \\(n^3\\) for \\(n\\) rows. Worked: if 10,000 rows take 2 minutes, 100,000 rows (10× more) take 100× to 1,000× longer: from about 3 hours to about 33 hours. A full table of pairwise similarities for 100,000 rows would hold 10 billion numbers, about 80 GB. Beyond roughly 50,000 rows, use `LinearSVC`, `SGDClassifier(loss=\"hinge\")`, or a different model.",
      },
      {
        type: "h2",
        text: "6. More than two classes",
      },
      {
        type: "p",
        text: "An SVM separates two groups. For \\(k\\) classes, `SVC` trains one small SVM for every pair of classes (**one-vs-one**) and lets them vote: \\(k(k-1)/2\\) models. Four triage levels → 6 models. Ten classes → 45. `LinearSVC` instead trains one model per class against the rest (one-vs-rest): \\(k\\) models.",
      },
      {
        type: "h2",
        text: "7. A short note on SVR",
      },
      {
        type: "p",
        text: "Support vector regression (`SVR`) predicts a number, such as length of stay. It turns the street idea around: it wants as many rows as possible inside a tube of half-width \\(\\varepsilon\\) (epsilon) around the prediction, and charges only for the part of an error outside the tube. Worked, \\(\\varepsilon = 0.5\\) days: true stay 7.5, prediction 7.2, error 0.3, loss 0. Prediction 8.4, error 0.9, loss 0.9 − 0.5 = 0.4. Scaling, C, kernels and gamma work as before.",
      },
      {
        type: "reveal",
        title: "Pause",
        prompt: "You search C in [0.1, 1, 10] and gamma in [0.01, 0.1, 1, 10] with 4-fold cross-validation. How many fits is that, before the final refit? And with 2,000 rows of which 100 are positive, what is the positive class weight under class_weight=\"balanced\"?",
        answer: "3 × 4 = 12 combinations × 4 folds = 48 fits (49 with the refit). Positive weight = 2000 / (2 × 100) = 10. Negative weight = 2000 / (2 × 1900) ≈ 0.53.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Practise it",
        text: "Task 6 builds the pipeline from section 1 on the real hour-6 table. Task 7 runs the search from section 2. Task 8 switches on `class_weight=\"balanced\"` from section 3 and reports sensitivity and specificity.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    slug: "when-to-use",
    number: "10",
    title: "SVM, logistic regression or a forest: when to pick each",
    minutes: 18,
    summary: "Pick by data size, the need for probabilities and readable reasons, and what wins on an honest future slice. Leakage and time splits apply to all three.",
    blocks: [
      {
        type: "p",
        text: "An SVM is one tool. A machine-learning engineer is paid to pick the right tool and to prove the choice on data the model has not seen. This last page puts the three classifiers you know side by side and repeats the two mistakes that sink all of them.",
      },
      {
        type: "callout",
        tone: "note",
        title: "What you already know from earlier modules",
        text: "Logistic regression: a linear score through a sigmoid, readable weights, natural probabilities. Decision trees and random forests: questions on one column at a time, no scaling needed, robust to odd units, probabilities from leaf frequencies. Leakage and time splits from the decision-tree module. And everything on pages 01–09.",
      },
      {
        type: "h2",
        text: "Side by side",
      },
      {
        type: "table",
        caption: "No column is the winner. Pick by what the job needs.",
        headers: ["", "Logistic regression", "SVM", "Random forest"],
        rows: [
          ["Boundary", "Straight", "Straight, or curved with a kernel", "Steps along the columns, many trees averaged"],
          ["Needs scaling", "Yes, for regularization", "Yes, always", "No"],
          ["Output", "Probability", "Signed score; probability needs calibration", "Averaged leaf frequency"],
          ["Readable", "Weights per column", "Linear: weights. RBF: little", "Feature importance, no single rule"],
          ["Big data (100k+ rows)", "Fast", "Linear fast; kernel slow (n² to n³)", "Fast, parallel"],
          ["Main knobs", "Regularization strength", "C, gamma, kernel", "Number of trees, depth, max_features"],
          ["Missing values, categories", "Fill and encode", "Fill and encode", "Easier, still a decision"],
        ],
      },
      {
        type: "h2",
        text: "When an SVM is a good pick",
      },
      {
        type: "ul",
        items: [
          "Small to medium tables (hundreds to tens of thousands of rows) with numeric columns.",
          "Many columns compared with rows, such as text or gene data, where a linear SVM is a strong baseline.",
          "A boundary that is clearly curved, where RBF beats a straight line on validation.",
        ],
      },
      {
        type: "h2",
        text: "When not to use one",
      },
      {
        type: "ul",
        items: [
          "Hundreds of thousands of rows and you want a curved boundary: kernel training time will hurt. Try a forest or gradient boosting.",
          "A clinician or regulator needs a reason for each alarm: logistic regression or a shallow tree is easier to defend.",
          "You need trustworthy probabilities out of the box: logistic regression gives them directly.",
          "Messy tables with many missing values and categories: a forest asks less of you.",
        ],
      },
      {
        type: "h2",
        text: "Leakage: the bug every model shares",
      },
      {
        type: "p",
        text: "An SVM will happily put a large weight on a leaked column, just as a tree will split on it. The common leaks: fitting the scaler on all rows (page 06), a column recorded after the prediction time (an ICU transfer flag at hour 12 used for an hour-6 alarm), and the same patient in both training and test rows. Keep preprocessing inside the Pipeline, and ask of every column: would I know this at hour 6?",
      },
      {
        type: "h2",
        text: "Time splits: test on the future",
      },
      {
        type: "p",
        text: "A model is used on next month’s patients, so test it that way. Worked: twelve months of admissions, 1,200 rows. Train and tune on January to September (900 rows), freeze the model and threshold, then score October to December (300 rows) once. Inside the search, use `TimeSeriesSplit` instead of shuffled folds, so each validation fold comes after its training fold, and `GroupKFold` when one patient has several admissions.",
      },
      {
        type: "p",
        text: "When a patient comes back, a plain split by date can put their first visit in training and their second in test, and the model gets to recognise someone it has already met. The fix is to split **patients**, not rows: date each patient by their earliest admission, sort the patients by that date, put the latest quarter of patients (every one of their rows) in test, and everyone else in training. Worked: 8 patients, test fraction 0.25, so the 2 patients whose first admission is latest go to test, along with all their later visits; a patient who first came in January stays in training even if they returned in December.",
      },
      {
        type: "code",
        caption: "A time-aware search. Rows must be sorted by admission time first.",
        code: `from sklearn.model_selection import GridSearchCV, TimeSeriesSplit

search = GridSearchCV(
    svm_pipeline, param_grid,
    cv=TimeSeriesSplit(n_splits=4),
    scoring="roc_auc",
)
search.fit(X_train_sorted, y_train_sorted)`,
      },
      {
        type: "callout",
        tone: "practice",
        title: "A comparison you can run",
        text: "On the same time split and the same columns, fit logistic regression, a random forest, and the tuned SVM pipeline. Choose each model’s threshold on training rows for sensitivity 0.80, then report future-slice sensitivity and specificity in one table. Then drop the scaler from the SVM pipeline and run it again. The drop is the scaling lesson in one number.",
      },
      {
        type: "callout",
        tone: "practice",
        title: "Practise it",
        text: "Task 10 (Keep patients on one side of time) codes the patient split above. Task 11, the project, uses it to train an SVM and a logistic regression on earlier patients, choose each alarm threshold on training patients only, and report both on later patients once.",
      },
      {
        type: "reveal",
        title: "Pause",
        prompt: "On the future slice, an RBF SVM reaches specificity 0.71 at sensitivity 0.80. Logistic regression reaches 0.70. The ward wants to see why each alarm fired. Which do you hand over, and what would change your mind?",
        answer: "Logistic regression. A gain of 0.01 in specificity is within noise on a few hundred patients, and logistic regression gives readable weights and natural probabilities. A clear, repeatable gain (say several points, holding up across more than one future slice) that means many fewer false alarms per week could justify the harder-to-explain SVM.",
      },
      {
        type: "p",
        text: "The knowledge check is next, then the tasks: 0 to 5 by hand in plain Python (the score, the margins, the hinge loss, the scaler, the training loop and the kernels), 6 to 9 in scikit-learn (the pipeline, tuning, class weights and calibration), task 10 builds the patient time split from this page, and task 11, the project, puts it all together and compares your SVM with logistic regression.",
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
