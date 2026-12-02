import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Field from "../components/Field.jsx";
import { signup } from "../api/auth";
import { useToast } from "../context/ToastContext.jsx";
import { validateSignup } from "../utils/validation";
import { getErrorMessage } from "../utils/errors";

export default function Signup() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setServerError("");
    const found = validateSignup(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await signup({ username: form.username.trim(), email: form.email.trim(), password: form.password });
      toast.success("Account created. Please log in.");
      navigate("/login", { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err)); // e.g. "A user with this username already exists."
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card narrow">
      <h1>Create an account</h1>
      {serverError && <div className="alert alert-error" role="alert">{serverError}</div>}
      <form onSubmit={submit} noValidate>
        <Field id="username" name="username" label="Username" value={form.username} onChange={change} error={errors.username} autoComplete="username" />
        <Field id="email" name="email" type="email" label="Email" value={form.email} onChange={change} error={errors.email} autoComplete="email" />
        <Field id="password" name="password" type="password" label="Password" value={form.password} onChange={change} error={errors.password} autoComplete="new-password" />
        <p className="hint">At least 8 characters with an uppercase letter, a lowercase letter and a number.</p>
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>{submitting ? "Creating account..." : "Sign up"}</button>
      </form>
      <p className="muted">Already have an account? <Link to="/login">Log in</Link></p>
    </section>
  );
}