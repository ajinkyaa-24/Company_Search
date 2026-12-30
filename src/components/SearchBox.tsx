import { Icon } from "./Icon";

type Props = { value: string; loading: boolean; onChange: (value: string) => void };

// Its visible label is in the blue band at the top, in page.tsx.
export function SearchBox({ value, loading, onChange }: Props) {
  return (
    <div className="relative min-w-0 flex-1">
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
