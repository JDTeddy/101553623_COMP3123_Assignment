import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../components/Avatar.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { getEmployees, searchEmployees, deleteEmployee } from "../api/employees";
import { useToast } from "../context/ToastContext.jsx";
import { getErrorMessage } from "../utils/errors";
import { formatSalary } from "../utils/format";

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();
  const latestRequest = useRef(0);

  // Loads the full list, or calls the BACKEND search API when a search box has text
  const load = useCallback(async () => {
    const requestNumber = ++latestRequest.current;
    setLoading(true);
    setError("");
    try {
      const d = department.trim();
      const p = position.trim();
      const data = d || p
        ? await searchEmployees({ ...(d && { department: d }), ...(p && { position: p }) })
        : await getEmployees();
      if (requestNumber === latestRequest.current) setEmployees(data); // ignore out-of-date responses
    } catch (err) {
      if (requestNumber === latestRequest.current) setError(getErrorMessage(err));
    } finally {
      if (requestNumber === latestRequest.current) setLoading(false);
    }
  }, [department, position]);

  // Debounce: wait 400 ms after the user stops typing instead of sending a request on every key press
  const firstLoad = useRef(true);
  useEffect(() => {
    const delay = firstLoad.current ? 0 : 400; // the first load is immediate, typing is debounced
    firstLoad.current = false;
    const timer = setTimeout(load, delay);
    return () => clearTimeout(timer); // typing again cancels the pending request
  }, [load]);

  const clearSearch = () => { setDepartment(""); setPosition(""); };
  const isSearching = Boolean(department.trim() || position.trim());

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteEmployee(toDelete._id);
      toast.success(`${toDelete.first_name} ${toDelete.last_name} was deleted.`);
      setToDelete(null);
      load();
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

      <form className="card search" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="field">
          <label htmlFor="search-department">Department</label>
          <input id="search-department" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Engineering" maxLength={100} />
        </div>
        <div className="field">
          <label htmlFor="search-position">Position</label>
          <input id="search-position" value={position} onChange={(e) => setPosition(e.target.value)} placeholder="e.g. Developer" maxLength={100} />
        </div>
        <button type="button" className="btn btn-outline" onClick={clearSearch} disabled={!isSearching}>Clear search</button>
      </form>

      {loading && <p className="state" role="status">Loading employees...</p>}
      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error} <button type="button" className="link-button" onClick={load}>Try again</button>
        </div>
      )}
      {!loading && !error && employees.length === 0 && (
        <p className="state">{isSearching ? "No employees match your search." : "No employees yet. Add your first employee to get started."}</p>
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