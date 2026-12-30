import type { CSSProperties } from "react";
import type { Count } from "@/lib/companies";

// From dark to light, so the largest group stands out most.
const TILE_SHADES = [
  "bg-brand-dark text-white",
  "bg-brand text-white",
  "bg-brand-soft text-brand-dark",
  "bg-brand-pale text-brand-dark",
];

type Props = {
  states: Count[];
  statuses: Count[];
  onChoose: (filter: { state: string } | { status: string }) => void;
};

// The first screen: how the companies are spread. Every number is a button that
// shows those companies, exactly like choosing the same filter.
export function Overview({ states, statuses, onChoose }: Props) {
  const total = statuses.reduce((sum, { count }) => sum + count, 0);
  const largest = states[0].count;
  const smallest = states[states.length - 1].count;
  // The more companies, the darker the bar: 100% is the darkest blue.
  const shade = (count: number) =>
    `${((count - smallest) / (largest - smallest || 1)) * 100}%`;

  return (
    <div id="browse" className="appear">
      <h2 className="text-xl font-bold">Or browse all {total} companies by status or state</h2>

      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        {statuses.map(({ name, count }, index) => (
          <button
            key={name}
            type="button"
            onClick={() => onChoose({ status: name })}
            className={`status-tile ${TILE_SHADES[index % TILE_SHADES.length]}`}
          >
            <span className="text-4xl font-bold">{count}</span>
            <span className="font-medium">{name}</span>
          </button>
        ))}
      </div>

      <section className="panel mt-3">
        <h3 className="font-semibold">Companies by state</h3>
        <div className="mt-2 flex sm:gap-2">
          {states.map(({ name, count }) => (
            <button
              key={name}
              type="button"
              onClick={() => onChoose({ state: name })}
              className="state-column"
            >
              {/* Bars start at zero, so their heights can be compared fairly. */}
              <span className="flex h-56 w-full items-end pt-7">
                <span
                  className="relative mx-auto block w-full max-w-12"
                  style={{ height: `${(count / largest) * 100}%` }}
                >
                  <span className="absolute inset-x-0 -top-7 font-semibold tabular-nums">
                    {count}
                  </span>
                  <span className="bar" style={{ "--shade": shade(count) } as CSSProperties} />
                </span>
              </span>
              <span className="state-label">{name}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
