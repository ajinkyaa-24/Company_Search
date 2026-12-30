type Props = { value: string; onChange: (value: string) => void };

export function SearchBox({ value, onChange }: Props) {
  return (
    <div>
      <label htmlFor="q" className="mb-2 block font-semibold">
        Company name, old name or company number
      </label>
      <input
        id="q"
        name="q"
        type="search"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field w-full text-lg"
      />
    </div>
  );
}
