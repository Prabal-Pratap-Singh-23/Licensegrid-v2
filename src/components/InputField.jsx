// Reusable text/number/date input with label + inline error
export default function InputField({ label, name, error, hint, ...rest }) {
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} aria-invalid={!!error} {...rest} />
      {error ? <span className="error">{error}</span> : hint && <span className="hint">{hint}</span>}
    </div>
  );
}
