import { useState } from "react";
import InputField from "./InputField";
import SelectField from "./SelectField";
import { DEPARTMENTS } from "./LicenseForm";

export default function AssignSeatForm({ license, onSubmit, onCancel }) {
  const [user, setUser] = useState("");
  const [dept, setDept] = useState(license.department);
  const [project, setProject] = useState("");
  const [touched, setTouched] = useState(false);

  let error;
  const name = user.trim();
  if (!name) error = "Enter the person's name.";
  else if (license.seats.some((s) => s.user.toLowerCase() === name.toLowerCase())) error = `${name} already has a ${license.name} seat.`;
  else if (license.seats.length >= license.totalSeats) error = `All ${license.totalSeats} seats are in use. Revoke one first.`;

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!error) onSubmit({ user: name, dept, project: project.trim() });
  };

  return (
    <form onSubmit={submit} noValidate className="form-grid one">
      <InputField label="Employee name" name="user" value={user} onChange={(e) => setUser(e.target.value)} onBlur={() => setTouched(true)} error={touched ? error : undefined} />
      <SelectField label="Department" name="dept" value={dept} options={DEPARTMENTS} onChange={(e) => setDept(e.target.value)} />
      <InputField label="Project" name="project" value={project} onChange={(e) => setProject(e.target.value)} hint="Optional, e.g. Mobile app" />
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn">Assign seat</button>
      </div>
    </form>
  );
}
