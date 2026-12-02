import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Field from "../components/Field.jsx";
import { login } from "../api/auth";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { validateLogin } from "../utils/validation";
import { getErrorMessage } from "../utils/errors";

export default function Login() {
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { saveSession } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setServerError("");
    const found = validateLogin(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true); // the submit button is disabled while the request runs
    try {
      const id = form.identifier.trim();
      // the backend accepts username + password OR email + password
      const payload = id.includes("@") ? { email: id, password: form.password } : { username: id, password: form.password };
      const data = await login(payload);
      saveSession(data.token);
      toast.success("Welcome back!");
      navigate("/employees", { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card narrow">
      <h1>Log in</h1>
      {serverError && <div className="alert alert-error" role="alert">{serverError}</div>}
      <form onSubmit={submit} noValidate>
        <Field id="identifier" name="identifier" label="Username or email" value={form.identifier} onChange={change} error={errors.identifier} autoComplete="username" />
        <Field id="password" name="password" type="password" label="Password" value={form.password} onChange={change} error={errors.password} autoComplete="current-password" />
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>{submitting ? "Logging in..." : "Log in"}</button>
      </form>
      <p className="muted">No account yet? <Link to="/signup">Sign up</Link></p>
    </section>
  );
}