/**
 * Support-vector-machine tasks: the agreed plan.
 *
 * The tasks are split across two files so two people can write them at the same time
 * without editing the same file. Starters follow the same split
 * (starters-core.ts and starters-practice.ts, keyed by task slug).
 *
 * Core — tasks-core.ts, numbers 0 to 5 (levels 0 and 1, built from scratch):
 *   0  Decision score and which side: w·x + b, and the sign gives the class.
 *   1  Margin and support vectors: the margin width 2/||w||, and which points sit on its edge.
 *   2  Hinge loss with C: max(0, 1 − y·score), and how C trades margin width against mistakes.
 *   3  Scale columns using training rows only: fit the mean and spread on train, apply to test.
 *   4  Train a linear SVM by seeded subgradient descent.
 *   5  Kernel functions: linear, polynomial and RBF.
 *
 * Practice — tasks-practice.ts, numbers 6 to 11 (levels 2 and 3, scikit-learn on the cohorts):
 *   6  Scaled SVC pipeline on the legal hour-6 columns.
 *   7  Tune C and gamma with cross-validation.
 *   8  Class imbalance with class_weight.
 *   9  Calibrated probabilities and a sensitivity threshold.
 *   10 Patient time split.
 *   11 Project: hour-6 SVM early warning, compared with logistic regression.
 */
import { coreTasks } from "@/lib/content/support-vector-machines/tasks-core";
import { practiceTasks } from "@/lib/content/support-vector-machines/tasks-practice";
import type { Task, TaskLevel } from "@/lib/content/types";

export const LEVEL_LABELS: Record<TaskLevel, string> = {
  0: "Level 0 · the margin by hand",
  1: "Level 1 · training from scratch",
  2: "Level 2 · the scikit-learn workflow",
  3: "Level 3 · project",
};

export const tasks: Task[] = [...coreTasks, ...practiceTasks].sort((a, b) => a.number - b.number);

export const TOTAL_POINTS = tasks.reduce((sum, task) => sum + task.points, 0);

export function taskBySlug(slug: string): Task | undefined {
  return tasks.find((task) => task.slug === slug);
}

export function earlierTasks(slug: string): Task[] {
  const index = tasks.findIndex((task) => task.slug === slug);
  if (index <= 0) return [];
  return tasks.slice(0, index);
}
