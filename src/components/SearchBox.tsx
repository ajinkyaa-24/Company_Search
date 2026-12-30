type Props = { value: string; onChange: (value: string) => void };

export function SearchBox({ value, onChange }: Props) {
  return (
    <div>
      <label htmlFor="q" className="block font-bold">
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
        className="w-full border p-3 text-lg"
      />
    </div>
  );
}
