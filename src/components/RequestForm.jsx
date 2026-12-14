import { useState } from "react";
import InputField from "./InputField";
import SelectField from "./SelectField";
import { DEPARTMENTS } from "./LicenseForm";

const empty = { tool: "", requester: "", department: "Engineering", estCost: "", reason: "" };

export default function RequestForm({ onSubmit, onCancel }) {
  const [v, setV] = useState(empty);
  const [touched, setTouched] = useState({});
  const change = (e) => setV((x) => ({ ...x, [e.target.name]: e.target.value }));
  const blur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const errors = {};
  if (!v.tool.trim()) errors.tool = "Enter the tool's name.";
  if (!v.requester.trim()) errors.requester = "Enter your name.";
  if (v.estCost === "" || Number(v.estCost) < 0) errors.estCost = "Enter the estimated monthly cost (0 if free).";
  if (v.reason.trim().length < 10) errors.reason = "Explain why the team needs it, in at least 10 characters.";
  const show = (f) => (touched[f] ? errors[f] : undefined);

  const submit = (e) => {
    e.preventDefault();
    setTouched({ tool: true, requester: true, estCost: true, reason: true });
    if (Object.keys(errors).length) return;
    onSubmit({ tool: v.tool.trim(), requester: v.requester.trim(), department: v.department, estCost: Number(v.estCost), reason: v.reason.trim() });
  };

  return (
    <form onSubmit={submit} noValidate className="form-grid">
      <InputField label="Tool name" name="tool" value={v.tool} onChange={change} onBlur={blur} error={show("tool")} placeholder="e.g. Canva Pro" />
      <InputField label="Your name" name="requester" value={v.requester} onChange={change} onBlur={blur} error={show("requester")} />
      <SelectField label="Department" name="department" value={v.department} options={DEPARTMENTS} onChange={change} />
      <InputField label="Estimated cost ($/month)" name="estCost" type="number" min="0" value={v.estCost} onChange={change} onBlur={blur} error={show("estCost")} />
      <div className="span2"><InputField label="Why do you need it?" name="reason" value={v.reason} onChange={change} onBlur={blur} error={show("reason")} /></div>
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn">Send request</button>
      </div>
    </form>
  );
}
