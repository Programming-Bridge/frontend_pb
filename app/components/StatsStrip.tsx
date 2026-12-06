/**
 * "How we work with you" strip — concrete commitments instead of unverifiable metrics.
 * (Kept under the StatsStrip name so existing pages keep working.)
 */
const commitments = [
  { title: "Fixed-price milestones", body: "Every stage is scoped and priced before work starts." },
  { title: "You own everything", body: "Code, designs and accounts are yours from day one." },
  { title: "Demo every two weeks", body: "Working software you can click through, not slide decks." },
  { title: "Support after launch", body: "We stay on for fixes, updates and new features." },
];

export function StatsStrip() {
  return (
    <section aria-labelledby="commitments-heading" className="w-full border-b border-border bg-surface">
      {/* Visually hidden h2 so the h3s below follow a heading of their own. */}
      <h2 id="commitments-heading" className="sr-only">
        Our commitments
      </h2>
      <div className="reveal-stagger mx-auto grid max-w-7xl grid-cols-1 divide-y divide-border px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x lg:px-8">
        {commitments.map((c) => (
          <div key={c.title} className="py-8 sm:px-6 sm:py-10 lg:first:pl-0">
            <h3 className="text-lg font-semibold text-foreground">{c.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{c.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default StatsStrip;
