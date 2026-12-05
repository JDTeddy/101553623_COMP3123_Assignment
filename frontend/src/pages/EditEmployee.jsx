import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EmployeeForm from "../components/EmployeeForm.jsx";
import { getEmployee, updateEmployee } from "../api/employees";
import { useToast } from "../context/ToastContext.jsx";
import { getErrorMessage, getEmployeeLoadMessage } from "../utils/errors";
import { toDateInput } from "../utils/format";

export default function EditEmployee() {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    getEmployee(id).then(setEmployee).catch((err) => setLoadError(getEmployeeLoadMessage(err)));
  }, [id]);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setServerError("");
    try {
      await updateEmployee(id, formData);
      toast.success("Employee updated.");
      navigate(`/employees/${id}`);
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError) return (
    <div className="alert alert-error" role="alert">{loadError} <Link to="/employees">Back to employees</Link></div>
  );
  if (!employee) return <p className="state" role="status">Loading employee...</p>;

  return (
    <section>
      <h1>Edit {employee.first_name} {employee.last_name}</h1>
      <EmployeeForm
        initial={{ ...employee, salary: String(employee.salary), date_of_joining: toDateInput(employee.date_of_joining) }}
        existingPicture={employee.profile_picture}
        submitLabel="Save changes"
        submitting={submitting}
        serverError={serverError}
        onSubmit={handleSubmit}
      />
    </section>
  );
}