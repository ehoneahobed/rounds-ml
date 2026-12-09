import type { Question } from "@/lib/content/quiz";

/** 13 of 16, about 80%. */
export const PASS_MARK = 13;

/**
 * One or more questions per concept page, in teaching order (pages 01–10).
 * Hand calculations: margin, score, margin width, hinge loss, one update step,
 * scaling leakage, Platt scaling and class_weight.
 */
export const questions: Question[] = [
  // 01 Drawing a line between two groups
  {
    id: "which-line",
    prompt:
      "Two straight lines both separate every training patient correctly. Line 1 passes 0.02 lactate units from the closest no patient and 0.8 units from the closest yes patient. Line 2 passes 0.41 units from each. Which one does an SVM keep?",
    choices: [
      { id: "A", text: "Either one. Both get every training row right, so they are equally good" },
      { id: "B", text: "Line 1, because it stays far from the yes patients" },
      { id: "C", text: "Line 2, because it leaves the most room on both sides" },
      { id: "D", text: "Neither. An SVM only draws curved boundaries" },
    ],
    correct: "C",
    explanation:
      "An SVM keeps the line with the most empty space on both sides. Line 2 has 0.41 on each side; Line 1 has only 0.02 on the no side. Both are perfect on the training rows, which is why A is tempting, but they are not equal on new patients: a low-risk patient only slightly different from that no patient would land on the wrong side of Line 1.",
  },

  // 02 The widest street: margin and support vectors
  {
    id: "margin-by-hand",
    prompt:
      "One column, lactate. Patients who did not deteriorate: 1.0, 1.5, 2.2. Patients who did: 3.4, 4.0. What is the margin width, and where is the boundary?",
    choices: [
      { id: "A", text: "Margin 0.6, boundary 2.8" },
      { id: "B", text: "Margin 1.2, boundary 2.8" },
      { id: "C", text: "Margin 3.0, boundary 2.5" },
      { id: "D", text: "Margin 1.2, boundary 2.5" },
    ],
    correct: "B",
    explanation:
      "The empty stretch runs from the highest no (2.2) to the lowest yes (3.4). The margin is the whole street: 3.4 − 2.2 = 1.2. The boundary is its middle: (2.2 + 3.4) / 2 = 2.8. 0.6 is tempting because it is the room on one side only, from the boundary to one curb; the margin is curb to curb.",
  },
  {
    id: "support-vectors",
    prompt:
      "Same patients: no at 1.0, 1.5, 2.2 and yes at 3.4, 4.0. Which patients could you delete without moving the boundary at all?",
    choices: [
      { id: "A", text: "1.0, 1.5 and 4.0" },
      { id: "B", text: "2.2 and 3.4" },
      { id: "C", text: "All of them. The boundary is fixed once it is drawn" },
      { id: "D", text: "None of them. Every row pulls on the boundary" },
    ],
    correct: "A",
    explanation:
      "Only the support vectors, the rows on the curbs, hold the street in place. Here those are 2.2 and 3.4. The other three are far from the boundary, so removing them changes nothing. B is the tempting trap: 2.2 and 3.4 are exactly the rows you cannot delete, because removing either one lets the street widen and the boundary move. D describes linear regression, where every row pulls on the line.",
  },

  // 03 The score w·x + b and which side a point falls
  {
    id: "score-sign",
    prompt:
      "A trained SVM has weights w = (2, 0.05) for (lactate, age) and offset b = −8. A patient has lactate 2.5 and age 50. What is the score, and where does the patient sit?",
    choices: [
      { id: "A", text: "+0.5: the yes side, inside the street" },
      { id: "B", text: "−0.5: the no side, outside the street" },
      { id: "C", text: "−0.5: a 0.5% risk of deterioration" },
      { id: "D", text: "−0.5: the no side, inside the street" },
    ],
    correct: "D",
    explanation:
      "Score = 2 × 2.5 + 0.05 × 50 − 8 = 5 + 2.5 − 8 = −0.5. Negative means the no side. The curbs are at −1 and +1, and −0.5 lies between −1 and 0, so the patient is inside the street. B is tempting because the sign is right, but outside the street would need a score of −1 or below. C is wrong because a score is not a probability or a percentage.",
  },
  {
    id: "margin-width",
    prompt: "A linear SVM on two scaled columns has weights w = (3, 4). How wide is its street (the margin, 2 / ‖w‖)?",
    choices: [
      { id: "A", text: "0.4" },
      { id: "B", text: "About 0.29" },
      { id: "C", text: "5" },
      { id: "D", text: "2.5" },
    ],
    correct: "A",
    explanation:
      "‖w‖ is the length of the weights: square each, add, take the square root. √(3² + 4²) = √(9 + 16) = √25 = 5. The margin is 2 / 5 = 0.4. About 0.29 is tempting: it comes from adding the weights (3 + 4 = 7, then 2 / 7), but length means square, add, square root. Big weights mean a narrow street, which is why training tries to keep them small.",
  },

  // 04 Soft margin, hinge loss and C
  {
    id: "hinge-by-hand",
    prompt:
      "The model is f(x) = 2x − 5 on lactate x. A patient with lactate 2.2 deteriorated (y = +1). What is this patient's hinge loss, max(0, 1 − y·f(x))?",
    choices: [
      { id: "A", text: "0.4" },
      { id: "B", text: "0" },
      { id: "C", text: "1.6" },
      { id: "D", text: "−0.6" },
    ],
    correct: "C",
    explanation:
      "f(2.2) = 4.4 − 5 = −0.6. With y = +1, y·f = −0.6. Loss = max(0, 1 − (−0.6)) = 1.6. It is above 1 because the patient is on the wrong side: a yes patient with a negative score. 0.4 is tempting if you drop the minus sign and do 1 − 0.6, but the score is negative, and subtracting a negative adds. A hinge loss is never negative, so D cannot be right.",
  },
  {
    id: "large-c",
    prompt:
      "An SVM with C = 1000 scores 0.99 on training rows and 0.74 on validation rows. Which change is most likely to help?",
    choices: [
      { id: "A", text: "Raise C to 10,000 so violations cost even more" },
      { id: "B", text: "Lower C (for example to 1 or 10) so the street can widen" },
      { id: "C", text: "Score the test rows to choose C" },
      { id: "D", text: "Remove the support vectors from the training rows" },
    ],
    correct: "B",
    explanation:
      "A big gap between training and validation is overfitting. A large C makes every violation expensive, so the SVM narrows the street to get odd training patients right. Lowering C makes violations cheaper, so the street widens and the model gets smoother. A is tempting because it sounds like trying harder, but it pushes further into overfitting. Choosing C on test rows (C) is leakage.",
  },

  // 05 How the model learns: subgradient descent
  {
    id: "update-step",
    prompt:
      "Current model: w = 0.5, b = −1, with C = 1 and learning rate 0.1. Training rows: x = 1 (y = −1), x = 3 (y = +1), x = 4 (y = +1). After one subgradient step, what is the new w?",
    choices: [
      { id: "A", text: "0.65" },
      { id: "B", text: "1.05" },
      { id: "C", text: "0.35" },
      { id: "D", text: "0.5 (no row is a violator)" },
    ],
    correct: "A",
    explanation:
      "Scores 0.5x − 1 are −0.5, 0.5 and 1.0. Times y: 0.5, 0.5 and 1.0. A violator has y·f below 1, so only x = 1 and x = 3 count; x = 4 sits exactly on the curb. grad_w = w − C × (sum of y·x over violators) = 0.5 − (−1 + 3) = −1.5. New w = 0.5 − 0.1 × (−1.5) = 0.65. 1.05 is the tempting slip: it counts x = 4 as a violator too, but y·f = 1 is not below 1, so that row does not push.",
  },

  // 06 Scaling and fitting the scaler on training rows only
  {
    id: "scaling-leakage",
    prompt:
      "Training ages are 30, 40 and 50 (mean 40, standard deviation about 8.16). A test patient is 60. After scaling the right way, what does the test patient become?",
    choices: [
      { id: "A", text: "About 1.34, because the scaler should be fit on all four ages" },
      { id: "B", text: "About 2.45" },
      { id: "C", text: "60, because test rows are never scaled" },
      { id: "D", text: "0, because scaling sets every value to the mean" },
    ],
    correct: "B",
    explanation:
      "Use the mean and spread learned from training rows only: (60 − 40) / 8.16 ≈ 2.45. A is the leak: fitting on all four ages (30, 40, 50, 60) gives mean 45 and spread about 11.18, so the patient becomes 15 / 11.18 ≈ 1.34 and looks less unusual than it really is, because it helped define normal. Test rows are scaled (with transform, not fit), so C is wrong too. A Pipeline keeps this right for you.",
  },

  // 07 Kernels and gamma
  {
    id: "choose-kernel",
    prompt:
      "Patients with very low and very high body temperature both deteriorate; those near 37 do not. Which approach can separate them?",
    choices: [
      { id: "A", text: "LinearSVC on raw temperature, with a large C" },
      { id: "B", text: "LinearSVC on raw temperature, with a small C" },
      { id: "C", text: "Drop the temperature column, because no line can use it" },
      { id: "D", text: "An RBF SVC, or a new column (t − 37)² with a linear SVM" },
    ],
    correct: "D",
    explanation:
      "The sick patients sit on both ends of the number line, so one straight cut cannot separate them. A new column (t − 37)² makes both ends large and the middle small, so a straight cut on it works. An RBF kernel gets a curved boundary without building the column. A is tempting because a large C tries hard to fit the training rows, but C only changes how wide the street is; it cannot bend a straight line into two cuts.",
  },
  {
    id: "gamma",
    prompt:
      "An RBF SVC with gamma = 10 scores 1.00 on training rows and 0.65 on validation rows. What should you try first?",
    choices: [
      { id: "A", text: "Lower gamma, so each support vector reaches further" },
      { id: "B", text: "Raise gamma to 100, so it fits the training rows even more closely" },
      { id: "C", text: "Raise C to 1000" },
      { id: "D", text: "Remove the StandardScaler, since RBF does not need it" },
    ],
    correct: "A",
    explanation:
      "Gamma sets the reach of each support vector. A large gamma means each one influences only its close neighbours, so the boundary wraps tightly around single patients: a memorized ward. A perfect training score with a much worse validation score is that. Lowering gamma makes the boundary smoother. Raising C (C) is tempting because it sounds like more effort, but it also pushes toward overfitting. RBF is built on distance, so it needs scaling even more (D is wrong).",
  },

  // 08 A score is not a probability
  {
    id: "score-not-probability",
    prompt: "decision_function returns 1.4 for a patient. A clinician asks for this patient's risk. What is honest?",
    choices: [
      { id: "A", text: "A 14% risk of deterioration" },
      { id: "B", text: "The patient is on the yes side and outside the street, but 1.4 is not a probability. A risk needs calibration first" },
      { id: "C", text: "A 1.4% risk of deterioration" },
      { id: "D", text: "The patient will certainly deteriorate, because the score is above 1" },
    ],
    correct: "B",
    explanation:
      "The SVM gives a decision score: the sign gives the side and the size says how clearly the row sits there. It is not a risk. To get one, fit Platt scaling (CalibratedClassifierCV) and check calibration on held-out rows. A is the tempting reading because logistic regression gave you probabilities, but 1.4 has no unit at all, so it is neither 14% nor 1.4%.",
  },
  {
    id: "platt-by-hand",
    prompt:
      "Platt scaling learned a = 2 and c = −1, so p = σ(2·f + c) where σ(z) = 1 / (1 + e^(−z)). A patient's SVM score is exactly 0. What probability does Platt scaling give?",
    choices: [
      { id: "A", text: "0.50, because the patient is on the boundary" },
      { id: "B", text: "0.73" },
      { id: "C", text: "About 0.27" },
      { id: "D", text: "0" },
    ],
    correct: "C",
    explanation:
      "2 × 0 + (−1) = −1, and σ(−1) = 1 / (1 + e¹) ≈ 1 / 3.72 ≈ 0.27. A is tempting because a score of 0 sits exactly on the boundary, but the learned offset c moves the probability away from 0.5. This is why the raw score and the probability can disagree near the boundary: predict would call this patient positive at 0.27. 0.73 is σ(+1), the sign flipped.",
  },

  // 09 The engineer's checklist
  {
    id: "class-weight",
    prompt:
      "2,000 training rows, 80 of them deteriorated. With class_weight=\"balanced\", each class's C is multiplied by n / (2 × n_class). What is the weight for the deteriorated class?",
    choices: [
      { id: "A", text: "12.5" },
      { id: "B", text: "25" },
      { id: "C", text: "0.04" },
      { id: "D", text: "1, because class_weight does not change C" },
    ],
    correct: "A",
    explanation:
      "2000 / (2 × 80) = 2000 / 160 = 12.5. The other class gets 2000 / (2 × 1920) ≈ 0.52, so a missed deterioration costs about 24 times as much as a false alarm, and the street can no longer cheaply ignore the rare class. 25 is the tempting slip: it forgets the 2 in the bottom of the formula (2000 / 80).",
  },
  {
    id: "linearsvc-big-data",
    prompt:
      "You have 2 million emails as rows and 50,000 word columns, and you want a spam classifier. Which SVM do you start with?",
    choices: [
      { id: "A", text: "SVC with an RBF kernel, because a curved boundary is always more accurate" },
      { id: "B", text: "SVC with an RBF kernel, tuned with a large GridSearchCV" },
      { id: "C", text: "LinearSVC (or SGDClassifier with loss=\"hinge\")" },
      { id: "D", text: "No SVM can handle more than 50,000 columns" },
    ],
    correct: "C",
    explanation:
      "LinearSVC draws a straight boundary and is fast on many rows and many columns, which is exactly text data, where a linear SVM is a strong baseline. A kernel SVC compares rows with each other, so its training time grows between n² and n³. At 2 million rows that is far too slow, and a big grid search (B) multiplies the cost. A is tempting, but curved is not always better; move to RBF only if it wins on validation by an amount that matters.",
  },

  // 10 SVM, logistic regression or a forest
  {
    id: "pick-model",
    prompt:
      "300,000 admissions, many missing values and category columns, and the boundary looks curved. You need a working model this week. Which do you try first?",
    choices: [
      { id: "A", text: "An RBF SVM, because the boundary is curved" },
      { id: "B", text: "A random forest" },
      { id: "C", text: "LinearSVC, because it is fast" },
      { id: "D", text: "Whichever scores best on a shuffled split of all rows, including the test rows" },
    ],
    correct: "B",
    explanation:
      "A forest handles curved boundaries, is fast on large tables, needs no scaling and asks less of you with missing values and categories. A is tempting because RBF handles curves, but on 300,000 rows kernel training (n² to n³) will hurt. LinearSVC is fast but draws only a straight line. Whatever you pick, compare models on an honest future slice with a time split; choosing on the test rows (D) is leakage.",
  },
];
