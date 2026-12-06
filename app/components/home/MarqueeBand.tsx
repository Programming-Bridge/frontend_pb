const DEFAULT_ITEMS = [
  "Web applications",
  "iOS & Android apps",
  "AI & automation",
  "Cloud & APIs",
  "Product & UI design",
  "WordPress & e-commerce",
];

interface MarqueeBandProps {
  items?: string[];
  /** "ink" sits on the dark band colour; "plain" on the page background. */
  tone?: "ink" | "plain";
}

/**
 * Large, slowly scrolling text band between sections. Purely decorative: the
 * same services are listed as real links elsewhere, so it is aria-hidden.
 * Stops (and shows a static row) for visitors who prefer reduced motion.
 */
export function MarqueeBand({ items = DEFAULT_ITEMS, tone = "plain" }: MarqueeBandProps) {
  const row = (
    <ul className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <li key={item} className="flex items-center">
          <span
            className={`whitespace-nowrap px-6 font-display text-4xl font-bold tracking-tight sm:px-10 sm:text-6xl lg:text-7xl ${
              i % 2 === 1
                ? tone === "ink"
                  ? "text-ink [paint-order:stroke_fill] [-webkit-text-stroke:3px_var(--ink-foreground)]"
                  : "text-background [paint-order:stroke_fill] [-webkit-text-stroke:3px_var(--foreground)]"
                : tone === "ink"
                  ? "text-ink-foreground"
                  : "text-foreground"
            }`}
          >
            {item}
          </span>
          <span className={tone === "ink" ? "text-ink-accent-2" : "text-brand-cyan"}>
            <svg viewBox="0 0 24 24" className="h-6 w-6 sm:h-8 sm:w-8" fill="currentColor">
              <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
            </svg>
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden border-b py-8 sm:py-12 ${
        tone === "ink" ? "border-white/10 bg-ink" : "border-border bg-background"
      }`}
    >
      <div className="motion-text-marquee flex w-max">
        {row}
        {row}
      </div>
    </div>
  );
}

export default MarqueeBand;
