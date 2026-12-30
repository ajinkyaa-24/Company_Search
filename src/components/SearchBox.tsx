import { Icon } from "./Icon";

type Props = { value: string; loading: boolean; onChange: (value: string) => void };

export function SearchBox({ value, loading, onChange }: Props) {
  return (
    <div className="relative min-w-0 flex-1">
      {/* Only screen readers get this label. Others see the hint inside the box. */}
      <label htmlFor="q" className="sr-only">
        Company name, former name or company number
      </label>
      <span className="absolute inset-y-0 left-4 flex items-center text-brand">
        {loading ? <span className="spinner" /> : <Icon name="search" />}
      </span>
      <input
        id="q"
        name="q"
        type="search"
        autoComplete="off"
        spellCheck={false}
        placeholder="Company name or number"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="search-input"
      />
    </div>
  );
}
