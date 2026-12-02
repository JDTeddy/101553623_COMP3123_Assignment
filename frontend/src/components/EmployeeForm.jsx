import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Field from "./Field.jsx";
import Avatar from "./Avatar.jsx";
import { validateEmployee, validateImage } from "../utils/validation";

const EMPTY = { first_name: "", last_name: "", email: "", position: "", department: "", salary: "", date_of_joining: "" };

// Used by both Add and Edit. "initial" pre-fills the form, "onSubmit" receives a FormData object.
export default function EmployeeForm({ initial, existingPicture, submitLabel, submitting, serverError, onSubmit }) {
  const [values, setValues] = useState({ ...EMPTY, ...initial }); // controlled components
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [fileError, setFileError] = useState("");

  // Free the temporary preview URL when it changes or the form closes
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const pickFile = (e) => {
    const chosen = e.target.files[0];
    setFile(null); setPreview(""); setFileError("");
    if (!chosen) return;
    const problem = validateImage(chosen);
    if (problem) { setFileError(problem); e.target.value = ""; return; }
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen)); // preview before submitting
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validateEmployee(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const data = new FormData();
    Object.entries(values).forEach(([k, v]) => data.append(k, typeof v === "string" ? v.trim() : v));
    if (file) data.append("profile_picture", file); // the name must match multer's .single("profile_picture")
    onSubmit(data);
  };

  return (
    <form onSubmit={submit} noValidate className="card form-grid">
      {serverError && <div className="alert alert-error" role="alert">{serverError}</div>}
      <Field id="first_name" name="first_name" label="First name" value={values.first_name} onChange={change} error={errors.first_name} autoComplete="given-name" />
      <Field id="last_name" name="last_name" label="Last name" value={values.last_name} onChange={change} error={errors.last_name} autoComplete="family-name" />
      <Field id="email" name="email" type="email" label="Email" value={values.email} onChange={change} error={errors.email} />
      <Field id="position" name="position" label="Position" value={values.position} onChange={change} error={errors.position} />
      <Field id="department" name="department" label="Department" value={values.department} onChange={change} error={errors.department} />
      <Field id="salary" name="salary" type="number" min="0" step="0.01" label="Salary (CAD)" value={values.salary} onChange={change} error={errors.salary} />
      <Field id="date_of_joining" name="date_of_joining" type="date" label="Date of joining" value={values.date_of_joining} onChange={change} error={errors.date_of_joining} />

      <div className="field span-2">
        <label htmlFor="profile_picture">Profile picture (JPEG, PNG or WebP, max 2 MB)</label>
        <div className="picture-row">
          {preview
            ? <img className="avatar" src={preview} alt="Preview of the selected profile picture" width="64" height="64" />
            : <Avatar path={existingPicture} name={`${values.first_name} ${values.last_name}`} size={64} />}
          <input id="profile_picture" type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} aria-describedby={fileError ? "picture-error" : undefined} />
        </div>
        {fileError && <p className="field-error" id="picture-error" role="alert">{fileError}</p>}
      </div>

      <div className="actions span-2">
        <Link to="/employees" className="btn btn-outline">Cancel</Link>
        <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? "Saving..." : submitLabel}</button>
      </div>
    </form>
  );
}