import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Avatar from "../components/Avatar.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { getEmployee, deleteEmployee } from "../api/employees";
import { useToast } from "../context/ToastContext.jsx";
import { getErrorMessage, getEmployeeLoadMessage } from "../utils/errors";
import { formatDate, formatSalary } from "../utils/format";

export default function EmployeeDetails() {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  // Opening /employees/<someone else's id> shows the backend's 403 / 404 message, never the data
  useEffect(() => {
    getEmployee(id).then(setEmployee).catch((err) => setError(getEmployeeLoadMessage(err)));
  }, [id]);

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteEmployee(id);
      toast.success("Employee deleted.");
      navigate("/employees", { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setConfirming(false);
      setDeleting(false);
    }
  };

  if (error) return <div className="alert alert-error" role="alert">{error} <Link to="/employees">Back to employees</Link></div>;
  if (!employee) return <p className="state" role="status">Loading employee...</p>;

  const fullName = `${employee.first_name} ${employee.last_name}`;
  const rows = [
    ["Email", employee.email],
    ["Position", employee.position],
    ["Department", employee.department],
    ["Salary", formatSalary(employee.salary)],
    ["Date of joining", formatDate(employee.date_of_joining)],
    ["Created", formatDate(employee.created_at)],
    ["Last updated", formatDate(employee.updated_at)],
  ];

  return (
    <section className="card details">
      <div className="details-head">
        <Avatar path={employee.profile_picture} name={fullName} size={120} />
        <div>
          <h1>{fullName}</h1>
          <p className="muted">{employee.position} - {employee.department}</p>
        </div>
      </div>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label} className="dl-row"><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <div className="actions">
        <Link to="/employees" className="btn btn-outline">Back</Link>
        <Link to={`/employees/${employee._id}/edit`} className="btn btn-primary">Edit</Link>
        <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>Delete</button>
      </div>
      {confirming && (
        <ConfirmDialog title="Delete employee?" message={`${fullName} will be permanently deleted.`} busy={deleting} onConfirm={remove} onCancel={() => setConfirming(false)} />
      )}
    </section>
  );
}