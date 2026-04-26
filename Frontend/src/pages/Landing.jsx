import "../main.css";
import { Link, useNavigate } from "react-router-dom";
import logo3 from "../assets/logo3.png"

export default function LandingPage() {
  const router = useNavigate();

  return (
    <div className="landingPage">

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="navLeft">
          <div className="logoIcon"></div>
          <h2>Nexus</h2>
        </div>

        <div className="navRight">
          <p onClick={() => router("/aljk23")}>Join as Guest</p>
          <p onClick={() => router("/auth")}>Register</p>
          <button onClick={() => router("/auth")} className="loginBtn">
            Login
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <div className="hero">

        {/* LEFT */}
        <div className="heroLeft">

          <div className="badge">HD Crystal-clear video calls</div>

          <h1>
            Connect <br />
            <span>Anytime, Anywhere</span>
          </h1>

          <p>
            High-quality video calls with your friends, family & team.
            Fast, secure & reliable.
          </p>

          <div className="featuresMini">
            <div>🔒 Secure</div>
            <div>⚡ Fast</div>
            <div>👥 Reliable</div>
          </div>

          <div className="heroBtns">
            <Link to="/auth" className="primaryBtn">
              Get Started
            </Link>

            <button
              className="secondaryBtn"
              onClick={() => router("/aljk23")}
            >
              Join Meeting
            </button>
          </div>

          <div className="trusted">
            Trusted by thousands of users worldwide
          </div>
        </div>

        <div className="heroRight">
          <div className="imageWrapper">
            <img src={logo3} alt="preview" />
          </div>
        </div>

      </div>

      <div className="devices">
        <p>WORKS ON ALL YOUR DEVICES</p>
        <div className="deviceList">
          <span>🍎 iOS</span>
          <span>🤖 Android</span>
          <span>🪟 Windows</span>
          <span>💻 macOS</span>
          <span>🌐 Web</span>
        </div>
      </div>

    </div>
  );
}