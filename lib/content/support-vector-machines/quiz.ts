import type { Question } from "@/lib/content/quiz";

/** Placeholder: raise this when the full question list is written. */
export const PASS_MARK = 1;

export const questions: Question[] = [
  {
    id: "margin",
    prompt: "Among all the lines that separate the two groups, a support vector machine picks the one that:",
    choices: [
      { id: "A", text: "Passes through the middle of all the points" },
      { id: "B", text: "Leaves the widest gap to the nearest point on each side" },
      { id: "C", text: "Touches as many points as possible" },
      { id: "D", text: "Is always horizontal" },
    ],
    correct: "B",
    explanation: "The SVM maximises the margin: the distance from the boundary to the closest points of each group.",
  },
];
