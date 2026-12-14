import { useState } from "react";
import InputField from "./InputField";
import { todayStr } from "../utils/helpers";

export default function PaymentForm({ defaultAmount, onSubmit, onCancel }) {
  const [v, setV] = useState({ date: todayStr(), amount: String(defaultAmount), note: "" });
  const [touched, setTouched] = useState(false);
  const change = (e) => setV((x) => ({ ...x, [e.target.name]: e.target.value }));

  const errors = {};
  if (!v.date) errors.date = "Choose the payment date.";
  if (v.amount === "" || Number(v.amount) <= 0) errors.amount = "Amount must be more than 0.";

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(errors).length) return;
    onSubmit({ date: v.date, amount: Number(v.amount), note: v.note.trim() || "Subscription payment" });
  };

  return (
    <form onSubmit={submit} noValidate className="form-grid one">
      <InputField label="Payment date" name="date" type="date" value={v.date} onChange={change} error={touched ? errors.date : undefined} />
      <InputField label="Amount ($)" name="amount" type="number" min="0" step="0.01" value={v.amount} onChange={change} error={touched ? errors.amount : undefined} />
      <InputField label="Note" name="note" value={v.note} onChange={change} hint="Optional, e.g. Annual invoice #1042" />
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn">Record payment</button>
      </div>
    </form>
  );
}
