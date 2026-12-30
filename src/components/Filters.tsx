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
    <div className="grid grid-cols-2 items-end gap-3 sm:flex">
      <label className="text-sm font-medium">
        State
        <select
          name="state"
          value={state}
          onChange={(event) => onChange({ state: event.target.value })}
          className="field mt-1 block w-full font-normal"
        >
          <option value="">All states</option>
          {states.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>

      <label className="text-sm font-medium">
        Status
        <select
          name="status"
          value={status}
          onChange={(event) => onChange({ status: event.target.value })}
          className="field mt-1 block w-full font-normal"
        >
          <option value="">All statuses</option>
          {statuses.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>

      {(state || status) && (
        <button type="button" onClick={onClear} className="button col-span-2">
          Clear filters
        </button>
      )}
    </div>
  );
}
