import { Link, NavLink, useNavigate } from "react-router";
import { useAuthenticatedUser } from "../../context/useAuthenticatedUser.js";
import "./NavigationBar.css";

function navigationLinkClassName({ isActive }) {
  return isActive
    ? "navigation-bar-link navigation-bar-link-active"
    : "navigation-bar-link";
}

export default function NavigationBar() {
  const { authenticatedUser, isCheckingSession, logOut } =
    useAuthenticatedUser();
  const navigate = useNavigate();

  async function handleLogOut() {
    await logOut();
    navigate("/login");
  }

  // Page links sit beside the brand where the eye lands first; account controls stay on the right.
  return (
    <header className="navigation-bar">
      <div className="navigation-bar-primary">
        <Link to="/" className="navigation-bar-brand">
          RepLog
        </Link>
        {!isCheckingSession && (
          <nav className="navigation-bar-links" aria-label="Main">
            {authenticatedUser && (
              <>
                <NavLink to="/workouts" className={navigationLinkClassName}>
                  Workouts
                </NavLink>
                <NavLink to="/breakdown" className={navigationLinkClassName}>
                  Breakdown
                </NavLink>
              </>
            )}
            <NavLink to="/exercises" className={navigationLinkClassName}>
              Exercises
            </NavLink>
            {authenticatedUser && (
              <NavLink to="/templates" className={navigationLinkClassName}>
                Templates
              </NavLink>
            )}
          </nav>
        )}
      </div>
      {!isCheckingSession && (
        <div className="navigation-bar-account">
          {authenticatedUser ? (
            <>
              <span className="navigation-bar-username">
                {authenticatedUser.username}
              </span>
              <button
                type="button"
                className="navigation-bar-log-out"
                onClick={handleLogOut}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navigationLinkClassName}>
                Log in
              </NavLink>
              <NavLink to="/register" className={navigationLinkClassName}>
                Register
              </NavLink>
            </>
          )}
        </div>
      )}
    </header>
  );
}

NavigationBar.propTypes = {};
