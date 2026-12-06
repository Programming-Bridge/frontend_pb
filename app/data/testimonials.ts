/**
 * Client testimonials.
 *
 * This list is intentionally EMPTY. Components that read it (e.g. the
 * TestimonialSlot in the contact section) render nothing until a real entry
 * exists, so no placeholder quote ever reaches the live site.
 *
 * To add one (only with the client's written permission):
 *
 *   export const testimonials: Testimonial[] = [
 *     {
 *       quote: "Exact words the client approved.",
 *       name: "Client's name",
 *       role: "Their job title",
 *       company: "Their company",
 *       project: "Optional: project name or link to /portfolio",
 *     },
 *   ];
 *
 * Keep the quote word-for-word as approved. Don't edit it for tone.
 */
export interface Testimonial {
  quote: string;
  name: string;
  role?: string;
  company?: string;
  /** Optional project name the quote refers to. */
  project?: string;
}

export const testimonials: Testimonial[] = [];
