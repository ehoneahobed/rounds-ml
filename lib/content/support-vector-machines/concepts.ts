import type { Concept } from "@/lib/content/types";

/**
 * Support-vector-machine concepts in teaching order.
 * Placeholder for now: the full concept pages are written in a later task.
 */
export const concepts: Concept[] = [
  {
    slug: "widest-gap",
    number: "01",
    title: "The widest gap between two groups",
    minutes: 5,
    summary: "A support vector machine draws the boundary that leaves the most room between the yes cases and the no cases.",
    blocks: [
      {
        type: "p",
        text: "Picture two groups of dots on a page: patients who got worse and patients who did not. Many straight lines could split them. A support vector machine picks the one line that stays as far as possible from the nearest dot on each side. That empty strip around the line is called the margin, and the few dots that touch its edges are the support vectors.",
      },
      {
        type: "callout",
        tone: "note",
        title: "Coming soon",
        text: "The full concept pages for this module are being written. For now this page is a short preview.",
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
