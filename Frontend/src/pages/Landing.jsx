import "../main.css";
import { Link, useNavigate } from "react-router-dom";
import logo3 from "../assets/logo3.png"
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

export default function LandingPage() {
  const router = useNavigate();

  return (
    <div className="landingPage">

     <Navbar />
      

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

        </div>

        <div className="heroRight">
          <div className="imageWrapper">
            <img src={logo3} alt="preview" />
          </div>
        </div>

      </div>

      
    <Footer />
    </div>
  );
}