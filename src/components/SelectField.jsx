// Reusable select with label + inline error
export default function SelectField({ label, name, options, error, ...rest }) {
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name} aria-invalid={!!error} {...rest}>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      {error && <span className="error">{error}</span>}
    </div>
  );
}
