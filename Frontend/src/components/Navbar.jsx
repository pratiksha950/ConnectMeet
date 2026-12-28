import { useContext, useState } from "react";
import {
  AppRegistrationRounded,
  CloseRounded,
  DarkModeRounded,
  HomeRounded,
  LightModeRounded,
  LoginRounded,
  LogoutRounded,
  MenuRounded,
  PersonRounded,
  VideocamRounded,
} from "@mui/icons-material";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AuthContext } from "../contexts/authContext.js";
import { useAppTheme } from "../contexts/useAppTheme.js";

function Navbar() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, userData, handleLogout } = useContext(AuthContext);
  const { theme, toggleTheme } = useAppTheme();

  if (pathname === "/video-meet") return null;

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="site-nav">
        <Link className="brand" to="/" onClick={closeMenu} aria-label="ConnectMeet home">
          <span className="brand-mark"><VideocamRounded /></span>
          <span>Connect<span className="brand-accent">Meet</span></span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          <NavLink to="/" end><HomeRounded />Home</NavLink>
          <NavLink to="/home"><PersonRounded />Account</NavLink>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <DarkModeRounded /> : <LightModeRounded />}
          </button>
          {isAuthenticated ? (
            <button type="button" className="button button-outline nav-logout" onClick={handleLogout}>
              <LogoutRounded /> Logout
            </button>
          ) : (
            <div className="auth-nav-actions">
              <Link className="button button-quiet" to="/auth"><LoginRounded />Log in</Link>
              <Link className="button button-primary nav-register" to="/auth?mode=register">
                <AppRegistrationRounded />Create account
              </Link>
            </div>
          )}
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {menuOpen ? <CloseRounded /> : <MenuRounded />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <NavLink to="/" end onClick={closeMenu}><HomeRounded />Home</NavLink>
          <NavLink to="/home" onClick={closeMenu}><PersonRounded />Account & meetings</NavLink>
          {!isAuthenticated && (
            <>
              <Link to="/auth" onClick={closeMenu}><LoginRounded />Log in</Link>
              <Link to="/auth?mode=register" onClick={closeMenu}><AppRegistrationRounded />Create account</Link>
            </>
          )}
          {isAuthenticated && (
            <button type="button" onClick={() => { closeMenu(); handleLogout(); }}>
              <LogoutRounded />Log out {userData?.name ? `(${userData.name})` : ""}
            </button>
          )}
        </nav>
      )}
    </header>
  );
}

export default Navbar;