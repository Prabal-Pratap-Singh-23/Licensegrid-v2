import useFetch from "../hooks/useFetch";

export default function RatesTable({ url, usd }) {
  const { data, loading, error, retry } = useFetch(url);
  if (loading) return <p role="status">Loading exchange rates…</p>;
  if (error) return (
    <div role="alert">
      <p>Rates could not be loaded. {error}</p>
      <button className="btn" onClick={retry}>Try again</button>
    </div>
  );
  const rates = Object.entries(data?.rates ?? {});
  if (!rates.length) return <p>No rates are available right now.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Currency</th><th>Rate per USD</th><th>Monthly spend</th></tr></thead>
        <tbody>
          {rates.map(([code, rate]) => (
            <tr key={code}>
              <td>{code}</td><td>{rate}</td>
              <td>{new Intl.NumberFormat("en-IN", { style: "currency", currency: code, maximumFractionDigits: 0 }).format(usd * rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">Rates dated {data.date}, from Frankfurter.</p>
    </div>
  );
}
