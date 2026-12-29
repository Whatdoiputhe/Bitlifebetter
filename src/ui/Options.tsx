interface Props<T extends string> {
  legend: string;
  name: string;
  value: T;
  options: { id: T; label: string; note?: string }[];
  columns: 2 | 3;
  onPick: (id: T) => void;
}

/** A group of large buttons where one is always chosen. */
export function Options<T extends string>({ legend, name, value, options, columns, onPick }: Props<T>) {
  return (
    <fieldset class="options">
      <legend>{legend}</legend>
      <div class={`grid cols-${columns}`}>
        {options.map((o) => (
          <label key={o.id} class="option">
            <input type="radio" name={name} checked={o.id === value} onChange={() => onPick(o.id)} />
            <span>
              {o.label}
              {o.note && <small>{o.note}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
