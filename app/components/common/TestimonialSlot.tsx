import type { Testimonial } from "@/app/data/testimonials";

interface TestimonialSlotProps {
  /** A real, approved testimonial. When missing or empty, the slot renders nothing. */
  testimonial?: Testimonial | null;
  className?: string;
}

/**
 * A single client quote with attribution.
 *
 * Renders NOTHING unless it receives a real testimonial with a quote and a name,
 * so it is safe to place in layouts before any testimonials exist.
 * Data lives in `app/data/testimonials.ts`.
 */
export function TestimonialSlot({ testimonial, className = "" }: TestimonialSlotProps) {
  if (!testimonial || !testimonial.quote?.trim() || !testimonial.name?.trim()) {
    return null;
  }

  const attribution = [testimonial.role, testimonial.company].filter(Boolean).join(", ");

  return (
    <figure className={`border-l-2 border-brand pl-5 ${className}`}>
      <blockquote className="font-display text-lg leading-snug text-foreground">
        <p>&ldquo;{testimonial.quote.trim()}&rdquo;</p>
      </blockquote>
      <figcaption className="mt-4 text-sm text-foreground-muted">
        <span className="font-semibold text-foreground">{testimonial.name}</span>
        {attribution && <span>, {attribution}</span>}
        {testimonial.project && (
          <span className="block text-xs text-foreground-subtle">{testimonial.project}</span>
        )}
      </figcaption>
    </figure>
  );
}

export default TestimonialSlot;
