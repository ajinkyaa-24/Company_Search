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
    <div className="flex flex-wrap items-end gap-4">
      <label>
        State
        <select
          name="state"
          value={state}
          onChange={(event) => onChange({ state: event.target.value })}
          className="block border p-2"
        >
          <option value="">All states</option>
          {states.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>

      <label>
        Status
        <select
          name="status"
          value={status}
          onChange={(event) => onChange({ status: event.target.value })}
          className="block border p-2"
        >
          <option value="">All statuses</option>
          {statuses.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>

      {(state || status) && (
        <button type="button" onClick={onClear} className="border p-2">
          Clear filters
        </button>
      )}
    </div>
  );
}
