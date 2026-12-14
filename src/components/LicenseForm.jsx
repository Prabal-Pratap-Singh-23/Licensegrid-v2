import { useState } from "react";
import InputField from "./InputField";
import SelectField from "./SelectField";
import { addDays, todayStr } from "../utils/helpers";

export const CATEGORIES = ["Communication", "Design", "Development", "Productivity", "Security", "Finance", "Other"];
export const DEPARTMENTS = ["Engineering", "Design", "Marketing", "Sales", "HR", "Finance", "Operations"];
const TERMS = ["Monthly", "12 months", "24 months", "36 months"];

const empty = {
  name: "", vendor: "", category: "Productivity", department: "Engineering",
  costPerSeat: "", totalSeats: "", billing: "Monthly", renewalDate: addDays(30),
  contact: "", autoRenew: true, approved: true, contractTerm: "Monthly", noticeDays: "0", startDate: todayStr(),
};

// Turn a saved license into form values (numbers become strings for inputs)
const toValues = (l) => ({
  ...empty, ...l,
  costPerSeat: String(l.costPerSeat), totalSeats: String(l.totalSeats), noticeDays: String(l.noticeDays ?? 0),
  contact: l.contact || "", approved: l.approved !== false, startDate: l.startDate || todayStr(),
});

// Validation lives in one pure function so each rule is easy to read
function validate(v, isEdit, minSeats) {
  const e = {};
  if (!v.name.trim()) e.name = "Enter the app name.";
  if (!v.vendor.trim()) e.vendor = "Enter the vendor name.";
  if (v.costPerSeat === "" || Number(v.costPerSeat) <= 0) e.costPerSeat = "Cost per seat must be more than 0.";
  if (v.totalSeats === "" || !Number.isInteger(Number(v.totalSeats)) || Number(v.totalSeats) < 1) e.totalSeats = "Seats must be a whole number, 1 or more.";
  else if (Number(v.totalSeats) < minSeats) e.totalSeats = `${minSeats} seats are already assigned. Revoke some first or enter ${minSeats} or more.`;
  if (!v.renewalDate) e.renewalDate = "Choose a renewal date.";
  else if (!isEdit && v.renewalDate < todayStr()) e.renewalDate = "Renewal date can't be in the past.";
  if (v.contact && !/^\S+@\S+\.\S+$/.test(v.contact)) e.contact = "Enter a valid email, like help@vendor.com.";
  if (v.noticeDays === "" || !Number.isInteger(Number(v.noticeDays)) || Number(v.noticeDays) < 0) e.noticeDays = "Enter whole days, 0 or more.";
  return e;
}

export default function LicenseForm({ initial, minSeats = 0, submitLabel = "Add license", onSubmit, onCancel }) {
  const isEdit = !!initial;
  const [values, setValues] = useState(isEdit ? toValues(initial) : empty);
  const [touched, setTouched] = useState({});
  const errors = validate(values, isEdit, minSeats);

  const handleChange = (ev) => {
    const { name, type, value, checked } = ev.target;
    setValues((v) => ({ ...v, [name]: type === "checkbox" ? checked : value }));
  };
  const handleBlur = (ev) => setTouched((t) => ({ ...t, [ev.target.name]: true }));
  const show = (f) => (touched[f] ? errors[f] : undefined);

  const submit = (ev) => {
    ev.preventDefault();
    setTouched(Object.fromEntries(Object.keys(values).map((k) => [k, true])));
    if (Object.keys(errors).length) return;
    onSubmit({
      name: values.name.trim(), vendor: values.vendor.trim(), category: values.category, department: values.department,
      costPerSeat: Number(values.costPerSeat), totalSeats: Number(values.totalSeats), billing: values.billing,
      renewalDate: values.renewalDate, contact: values.contact, autoRenew: values.autoRenew, approved: values.approved,
      contractTerm: values.contractTerm, noticeDays: Number(values.noticeDays), startDate: values.startDate,
    });
  };

  const c = { onChange: handleChange, onBlur: handleBlur };

  return (
    <form onSubmit={submit} noValidate className="form-grid">
      <InputField label="App name" name="name" value={values.name} error={show("name")} placeholder="e.g. Asana" {...c} />
      <InputField label="Vendor" name="vendor" value={values.vendor} error={show("vendor")} placeholder="e.g. Asana Inc." {...c} />
      <SelectField label="Category" name="category" value={values.category} options={CATEGORIES} {...c} />
      <SelectField label="Owning department" name="department" value={values.department} options={DEPARTMENTS} {...c} />
      <InputField label="Cost per seat ($/month)" name="costPerSeat" type="number" min="0" step="0.5" value={values.costPerSeat} error={show("costPerSeat")} {...c} />
      <InputField label="Total seats" name="totalSeats" type="number" min="1" value={values.totalSeats} error={show("totalSeats")} {...c} />
      <SelectField label="Billing cycle" name="billing" value={values.billing} options={["Monthly", "Annual"]} {...c} />
      <InputField label="Renewal date" name="renewalDate" type="date" value={values.renewalDate} error={show("renewalDate")} {...c} />
      <SelectField label="Contract term" name="contractTerm" value={values.contractTerm} options={TERMS} {...c} />
      <InputField label="Cancel notice (days)" name="noticeDays" type="number" min="0" value={values.noticeDays} error={show("noticeDays")} hint="How many days before renewal you must cancel" {...c} />
      <InputField label="Contract start date" name="startDate" type="date" value={values.startDate} {...c} />
      <InputField label="Vendor contact email" name="contact" type="email" value={values.contact} error={show("contact")} hint="Optional" {...c} />
      <div className="field checks">
        <label><input type="checkbox" name="autoRenew" checked={values.autoRenew} onChange={handleChange} /> Auto-renews</label>
        <label><input type="checkbox" name="approved" checked={values.approved} onChange={handleChange} /> Approved by IT</label>
      </div>
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn">{submitLabel}</button>
      </div>
    </form>
  );
}
