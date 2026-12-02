import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// The links change depending on whether the user is logged in
export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Main navigation">
        <Link to="/" className="brand">Employee Manager</Link>
        <div className="nav-links">
          {isAuthenticated ? (
            <>
              <NavLink to="/employees" end>Employees</NavLink>
              <NavLink to="/employees/add">Add employee</NavLink>
              <button type="button" className="btn btn-outline" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/signup">Sign up</NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}