import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AppLayout.css";

export default function AppLayout() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const isTeacher = auth.role === "teacher";
  const isParent = auth.role === "parent";
  const isStudent = auth.role === "student";

  return (
    <div className="app-layout">
      <header className="app-header">
        <Link to="/app" className="app-logo">Learnzo</Link>
        <nav className="app-nav">
          {isTeacher ? (
            <Link to="/app/teacher">Students</Link>
          ) : isParent ? (
            <Link to="/app/parent">My Child</Link>
          ) : isStudent ? (
            <>
              <Link to="/app">My Learning</Link>
              <Link to="/app/learn">Learn</Link>
            </>
          ) : (
            <>
              <Link to="/app">My Learning</Link>
              <Link to="/app/learn">Learn</Link>
            </>
          )}
          <button type="button" className="app-logout" onClick={handleLogout}>
            Log out
          </button>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
