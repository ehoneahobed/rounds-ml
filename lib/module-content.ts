import { concepts as treeConcepts, conceptBySlug as treeConceptBySlug, conceptNeighbors as treeConceptNeighbors } from "@/lib/content/concepts";
import { PASS_MARK as treePassMark, questions as treeQuestions } from "@/lib/content/quiz";
import {
  earlierTasks as treeEarlierTasks,
  LEVEL_LABELS as treeLevels,
  taskBySlug as treeTaskBySlug,
  tasks as treeTasks,
  TOTAL_POINTS as treePoints,
} from "@/lib/content/tasks";
import {
  conceptBySlug as introConceptBySlug,
  conceptNeighbors as introConceptNeighbors,
  concepts as introConcepts,
} from "@/lib/content/introduction/concepts";
import { PASS_MARK as introPassMark, questions as introQuestions } from "@/lib/content/introduction/quiz";
import {
  earlierTasks as introEarlierTasks,
  LEVEL_LABELS as introLevels,
  taskBySlug as introTaskBySlug,
  tasks as introTasks,
  TOTAL_POINTS as introPoints,
} from "@/lib/content/introduction/tasks";
import {
  conceptBySlug as sklearnConceptBySlug,
  conceptNeighbors as sklearnConceptNeighbors,
  concepts as sklearnConcepts,
} from "@/lib/content/scikit-learn/concepts";
import { PASS_MARK as sklearnPassMark, questions as sklearnQuestions } from "@/lib/content/scikit-learn/quiz";
import {
  earlierTasks as sklearnEarlierTasks,
  LEVEL_LABELS as sklearnLevels,
  taskBySlug as sklearnTaskBySlug,
  tasks as sklearnTasks,
  TOTAL_POINTS as sklearnPoints,
} from "@/lib/content/scikit-learn/tasks";
import {
  conceptBySlug as lineConceptBySlug,
  conceptNeighbors as lineConceptNeighbors,
  concepts as lineConcepts,
} from "@/lib/content/linear-regression/concepts";
import { PASS_MARK as linePassMark, questions as lineQuestions } from "@/lib/content/linear-regression/quiz";
import {
  earlierTasks as lineEarlierTasks,
  LEVEL_LABELS as lineLevels,
  taskBySlug as lineTaskBySlug,
  tasks as lineTasks,
  TOTAL_POINTS as linePoints,
} from "@/lib/content/linear-regression/tasks";
import {
  conceptBySlug as logConceptBySlug,
  conceptNeighbors as logConceptNeighbors,
  concepts as logConcepts,
} from "@/lib/content/logistic-regression/concepts";
import { PASS_MARK as logPassMark, questions as logQuestions } from "@/lib/content/logistic-regression/quiz";
import {
  earlierTasks as logEarlierTasks,
  LEVEL_LABELS as logLevels,
  taskBySlug as logTaskBySlug,
  tasks as logTasks,
  TOTAL_POINTS as logPoints,
} from "@/lib/content/logistic-regression/tasks";
import {
  conceptBySlug as forestConceptBySlug,
  conceptNeighbors as forestConceptNeighbors,
  concepts as forestConcepts,
} from "@/lib/content/random-forests/concepts";
import { PASS_MARK as forestPassMark, questions as forestQuestions } from "@/lib/content/random-forests/quiz";
import {
  earlierTasks as forestEarlierTasks,
  LEVEL_LABELS as forestLevels,
  taskBySlug as forestTaskBySlug,
  tasks as forestTasks,
  TOTAL_POINTS as forestPoints,
} from "@/lib/content/random-forests/tasks";
import {
  conceptBySlug as svmConceptBySlug,
  conceptNeighbors as svmConceptNeighbors,
  concepts as svmConcepts,
} from "@/lib/content/support-vector-machines/concepts";
import { PASS_MARK as svmPassMark, questions as svmQuestions } from "@/lib/content/support-vector-machines/quiz";
import {
  earlierTasks as svmEarlierTasks,
  LEVEL_LABELS as svmLevels,
  taskBySlug as svmTaskBySlug,
  tasks as svmTasks,
  TOTAL_POINTS as svmPoints,
} from "@/lib/content/support-vector-machines/tasks";
import type { Concept, Task, TaskLevel } from "@/lib/content/types";
import type { Question } from "@/lib/content/quiz";
import type { ModuleId, ModuleMeta } from "@/lib/modules";

export type ModuleContent = {
  concepts: Concept[];
  conceptBySlug: (slug: string) => Concept | undefined;
  conceptNeighbors: (slug: string) => { previous?: Concept; next?: Concept };
  questions: Question[];
  passMark: number;
  tasks: Task[];
  taskBySlug: (slug: string) => Task | undefined;
  earlierTasks: (slug: string) => Task[];
  levelLabels: Record<TaskLevel, string>;
  totalPoints: number;
  wardNote: {
    title: string;
    lead: string;
    refusedLabel: string;
    thresholdLabel: string;
    failureLabel: string;
    handLabel: string;
  } | null;
};

const INTRO_CONTENT: ModuleContent = {
  concepts: introConcepts,
  conceptBySlug: introConceptBySlug,
  conceptNeighbors: introConceptNeighbors,
  questions: introQuestions,
  passMark: introPassMark,
  tasks: introTasks,
  taskBySlug: introTaskBySlug,
  earlierTasks: introEarlierTasks,
  levelLabels: introLevels,
  totalPoints: introPoints,
  wardNote: null,
};

const SKLEARN_CONTENT: ModuleContent = {
  concepts: sklearnConcepts,
  conceptBySlug: sklearnConceptBySlug,
  conceptNeighbors: sklearnConceptNeighbors,
  questions: sklearnQuestions,
  passMark: sklearnPassMark,
  tasks: sklearnTasks,
  taskBySlug: sklearnTaskBySlug,
  earlierTasks: sklearnEarlierTasks,
  levelLabels: sklearnLevels,
  totalPoints: sklearnPoints,
  wardNote: {
    title: "Ward note",
    lead: "Write this the way you would open a model review. Three short answers, each at least a sentence, and an honest tick that you checked a number by hand. Nothing here is uploaded.",
    refusedLabel: "Which columns did your pipeline refuse, and what decision time made them illegal?",
    thresholdLabel: "Which model did you ship, where did the threshold come from, and what did the later patients get?",
    failureLabel: "Name one way this pipeline fails on a real ward (a new assay, a new arrival route, a scikit-learn upgrade, drift in who gets a lactate).",
    handLabel: "I worked at least one threshold or confusion-matrix rate by hand before I trusted the editor.",
  },
};

const LINE_CONTENT: ModuleContent = {
  concepts: lineConcepts,
  conceptBySlug: lineConceptBySlug,
  conceptNeighbors: lineConceptNeighbors,
  questions: lineQuestions,
  passMark: linePassMark,
  tasks: lineTasks,
  taskBySlug: lineTaskBySlug,
  earlierTasks: lineEarlierTasks,
  levelLabels: lineLevels,
  totalPoints: linePoints,
  wardNote: {
    title: "Ward note",
    lead: "Write this the way you would open a model review. Three short answers, each at least a sentence, and an honest tick that you computed a fit by hand. Nothing here is uploaded.",
    refusedLabel: "Which columns did you refuse, and what decision time made them illegal?",
    thresholdLabel: "Which error metrics did you report on later arrivals, and what do the numbers mean in days?",
    failureLabel: "Name one way this length-of-stay line fails on a real ward.",
    handLabel: "I computed at least one slope, intercept, or MSE by hand before I trusted the editor.",
  },
};

const LOG_CONTENT: ModuleContent = {
  concepts: logConcepts,
  conceptBySlug: logConceptBySlug,
  conceptNeighbors: logConceptNeighbors,
  questions: logQuestions,
  passMark: logPassMark,
  tasks: logTasks,
  taskBySlug: logTaskBySlug,
  earlierTasks: logEarlierTasks,
  levelLabels: logLevels,
  totalPoints: logPoints,
  wardNote: {
    title: "Ward note",
    lead: "Write this the way you would open a model review. Three short answers, each at least a sentence, and an honest tick that you computed a probability or threshold by hand. Nothing here is uploaded.",
    refusedLabel: "Which columns did you refuse, and what decision time made them illegal?",
    thresholdLabel: "Where did the threshold come from, and what sensitivity were you buying?",
    failureLabel: "Name one way this logistic early-warning score fails on a real ward.",
    handLabel: "I computed at least one sigmoid value, log loss, or threshold by hand before I trusted the editor.",
  },
};

const TREE_CONTENT: ModuleContent = {
  concepts: treeConcepts,
  conceptBySlug: treeConceptBySlug,
  conceptNeighbors: treeConceptNeighbors,
  questions: treeQuestions,
  passMark: treePassMark,
  tasks: treeTasks,
  taskBySlug: treeTaskBySlug,
  earlierTasks: treeEarlierTasks,
  levelLabels: treeLevels,
  totalPoints: treePoints,
  wardNote: {
    title: "Ward note",
    lead: "Write this the way you would open a model review. Three short answers, each at least a sentence, and an honest tick that you computed a split by hand. Nothing here is uploaded.",
    refusedLabel: "Which columns did you refuse, and what decision time made them illegal?",
    thresholdLabel: "Where did the threshold come from, and what sensitivity were you buying?",
    failureLabel: "Name one way this tree fails on a real ward.",
    handLabel: "I computed at least one split by hand, including the weights, before I trusted the editor.",
  },
};

const FOREST_CONTENT: ModuleContent = {
  concepts: forestConcepts,
  conceptBySlug: forestConceptBySlug,
  conceptNeighbors: forestConceptNeighbors,
  questions: forestQuestions,
  passMark: forestPassMark,
  tasks: forestTasks,
  taskBySlug: forestTaskBySlug,
  earlierTasks: forestEarlierTasks,
  levelLabels: forestLevels,
  totalPoints: forestPoints,
  wardNote: {
    title: "Ward note",
    lead: "Write this the way you would open a model review. Three short answers, each at least a sentence, and an honest tick that you reasoned about bagging or a vote by hand. Nothing here is uploaded.",
    refusedLabel: "Which columns did you refuse, and what decision time made them illegal?",
    thresholdLabel: "Where did the threshold come from, and what sensitivity were you buying?",
    failureLabel: "Name one way this random-forest early-warning score fails on a real ward.",
    handLabel: "I computed at least one bootstrap vote, mean probability, or threshold by hand before I trusted the editor.",
  },
};

const SVM_CONTENT: ModuleContent = {
  concepts: svmConcepts,
  conceptBySlug: svmConceptBySlug,
  conceptNeighbors: svmConceptNeighbors,
  questions: svmQuestions,
  passMark: svmPassMark,
  tasks: svmTasks,
  taskBySlug: svmTaskBySlug,
  earlierTasks: svmEarlierTasks,
  levelLabels: svmLevels,
  totalPoints: svmPoints,
  wardNote: {
    title: "Ward note",
    lead: "Write this the way you would open a model review. Three short answers, each at least a sentence, and an honest tick that you worked a number by hand. Nothing here is uploaded.",
    refusedLabel: "Which columns did you refuse, and what decision time made them illegal?",
    thresholdLabel:
      "Where did the threshold come from, and where did the probabilities come from? (An SVM score is not a probability until you calibrate it.)",
    failureLabel:
      "Name one way this SVM early-warning score fails on a real ward (a new column left unscaled, a lab range that shifts, a kernel tuned to one cohort, very few positive cases).",
    handLabel: "I computed at least one decision score, hinge loss, or kernel value by hand before I trusted the editor.",
  },
};

const BY_ID: Record<ModuleId, ModuleContent> = {
  introduction: INTRO_CONTENT,
  "scikit-learn": SKLEARN_CONTENT,
  "linear-regression": LINE_CONTENT,
  "logistic-regression": LOG_CONTENT,
  "decision-trees": TREE_CONTENT,
  "random-forests": FOREST_CONTENT,
  "support-vector-machines": SVM_CONTENT,
};

/** Content pack for a module. */
export function contentFor(module: ModuleMeta): ModuleContent {
  return BY_ID[module.id];
}
