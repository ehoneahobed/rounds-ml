/**
 * Starter files for the support-vector-machine tasks.
 * Core and practice starters live in separate files so they can be written independently.
 */
import { coreStarters } from "@/lib/content/support-vector-machines/starters-core";
import { practiceStarters } from "@/lib/content/support-vector-machines/starters-practice";

export const starters: Record<string, string> = {
  ...coreStarters,
  ...practiceStarters,
};
