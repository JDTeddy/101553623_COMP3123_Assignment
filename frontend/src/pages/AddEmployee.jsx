import { useState } from "react";
import { useNavigate } from "react-router-dom";
import EmployeeForm from "../components/EmployeeForm.jsx";
import { createEmployee } from "../api/employees";
import { useToast } from "../context/ToastContext.jsx";
import { getErrorMessage } from "../utils/errors";

export default function AddEmployee() {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setServerError("");
    try {
      await createEmployee(formData);
      toast.success("Employee added.");
      navigate("/employees");
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <h1>Add employee</h1>
      <EmployeeForm submitLabel="Add employee" submitting={submitting} serverError={serverError} onSubmit={handleSubmit} />
    </section>
  );
}