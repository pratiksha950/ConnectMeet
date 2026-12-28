import { VideocamRounded } from "@mui/icons-material";
import { Link, useLocation } from "react-router-dom";

export default function Footer() {
  const { pathname } = useLocation();
  if (pathname === "/video-meet") return null;

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand brand-light" to="/">
            <span className="brand-mark"><VideocamRounded /></span>
            <span>Connect<span className="brand-accent">Meet</span></span>
          </Link>
          <p>Good conversations bring us closer. Meet your people, wherever they are.</p>
        </div>
        <div className="footer-links">
          <div>
            <h3>Explore</h3>
            <Link to="/">Home</Link>
            <Link to="/home">Meetings</Link>
            <a href="/#features">Features</a>
          </div>
          <div>
            <h3>Your account</h3>
            <Link to="/auth">Log in or register</Link>
            <Link to="/history">Meeting history</Link>
            <Link to="/home">Join a meeting</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} ConnectMeet</span>
        <span>Made for meaningful conversations.</span>
      </div>
    </footer>
  );
}