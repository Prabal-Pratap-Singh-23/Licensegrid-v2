export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav className="row" aria-label="Pages" style={{ marginTop: "1rem" }}>
      <button className="btn small ghost" disabled={page === 1} onClick={() => onChange(page - 1)}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button className="btn small ghost" disabled={page === pages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  );
}
