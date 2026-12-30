type Props = {
  states: string[];
  statuses: string[];
  state: string;
  status: string;
  onChange: (changes: { state?: string; status?: string }) => void;
  onClear: () => void;
};

export function Filters({ states, statuses, state, status, onChange, onClear }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2 md:flex">
      <label>
        <span className="sr-only">State</span>
        <select
          name="state"
          value={state}
          onChange={(event) => onChange({ state: event.target.value })}
          className="field block w-full md:h-14"
        >
          <option value="">All states</option>
          {states.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>

      <label>
        <span className="sr-only">Status</span>
        <select
          name="status"
          value={status}
          onChange={(event) => onChange({ status: event.target.value })}
          className="field block w-full md:h-14"
        >
          <option value="">All statuses</option>
          {statuses.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>

      {(state || status) && (
        <button type="button" onClick={onClear} className="button col-span-2 md:h-14">
          Clear filters
        </button>
      )}
    </div>
  );
}
