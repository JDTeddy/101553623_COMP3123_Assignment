import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../components/Avatar.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { getEmployees, deleteEmployee } from "../api/employees";
import { useToast } from "../context/ToastContext.jsx";
import { getErrorMessage } from "../utils/errors";
import { formatSalary } from "../utils/format";

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setEmployees(await getEmployees());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteEmployee(toDelete._id);
      toast.success(`${toDelete.first_name} ${toDelete.last_name} was deleted.`);
      setToDelete(null);
      load(); // refresh the list
    } catch (err) {
      toast.error(getErrorMessage(err));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section>
      <div className="page-head">
        <h1>Employees</h1>
        <Link to="/employees/add" className="btn btn-primary">Add employee</Link>
      </div>

      {loading && <p className="state" role="status">Loading employees...</p>}
      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error} <button type="button" className="link-button" onClick={load}>Try again</button>
        </div>
      )}
      {!loading && !error && employees.length === 0 && (
        <p className="state">No employees yet. Add your first employee to get started.</p>
      )}
      {!loading && !error && employees.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Picture</th><th scope="col">Name</th><th scope="col">Position</th>
                <th scope="col">Department</th><th scope="col">Salary</th><th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id}>
                  <td><Avatar path={emp.profile_picture} name={`${emp.first_name} ${emp.last_name}`} /></td>
                  <td>{emp.first_name} {emp.last_name}<div className="muted small">{emp.email}</div></td>
                  <td>{emp.position}</td>
                  <td>{emp.department}</td>
                  <td>{formatSalary(emp.salary)}</td>
                  <td className="row-actions">
                    <Link className="btn btn-small btn-outline" to={`/employees/${emp._id}`}>View</Link>
                    <Link className="btn btn-small btn-outline" to={`/employees/${emp._id}/edit`}>Edit</Link>
                    <button type="button" className="btn btn-small btn-danger" onClick={() => setToDelete(emp)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete employee?"
          message={`${toDelete.first_name} ${toDelete.last_name} will be permanently deleted. This cannot be undone.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </section>
  );
}