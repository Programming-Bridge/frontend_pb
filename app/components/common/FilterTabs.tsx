"use client";

interface FilterTabsProps {
  items: { label: string; count?: number }[];
  active: string;
  onChange: (label: string) => void;
  className?: string;
  ariaLabel?: string;
}

/** Understated text tabs with an underline for the active item. */
export function FilterTabs({ items, active, onChange, className = "", ariaLabel = "Filter" }: FilterTabsProps) {
  return (
    <div role="tablist" aria-label={ariaLabel} className={`flex flex-wrap gap-x-7 gap-y-3 ${className}`}>
      {items.map(({ label, count }) => {
        const isActive = label === active;
        return (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(label)}
            className={`relative cursor-pointer pb-2 text-sm font-semibold transition-colors ${
              isActive ? "text-foreground" : "text-foreground-subtle hover:text-foreground"
            }`}
          >
            {label}
            {typeof count === "number" && (
              <sup className="ml-1 text-[10px] font-medium text-foreground-subtle">{count}</sup>
            )}
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand transition-transform duration-300 ${
                isActive ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

export default FilterTabs;
