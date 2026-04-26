import { Link } from "react-router-dom";
import "../main.css";

export default function Footer() {
  return (
    <footer className="bigFooter">

      <div className="footerTop">

        <div className="footerBrand">
          <h2>Nexus</h2>
          <p>
            Experience seamless, high-quality video calls anytime, anywhere.
            Built for speed, security, and simplicity.
          </p>
        </div>

        <div className="footerGrid">

          <div>
            <h4>Product</h4>
            <Link to="#">Features</Link>
            <Link to="#">Security</Link>
            <Link to="#">Pricing</Link>
            <Link to="#">Integrations</Link>
          </div>

          <div>
            <h4>Company</h4>
            <Link to="#">About Us</Link>
            <Link to="#">Careers</Link>
            <Link to="#">Blog</Link>
            <Link to="#">Press</Link>
          </div>

          <div>
            <h4>Resources</h4>
            <Link to="#">Help Center</Link>
            <Link to="#">Community</Link>
            <Link to="#">Developers</Link>
            <Link to="#">Status</Link>
          </div>

          <div>
            <h4>Legal</h4>
            <Link to="#">Privacy Policy</Link>
            <Link to="#">Terms of Service</Link>
            <Link to="#">Cookies</Link>
          </div>

        </div>

        <div className="footerSubscribe">
          <h4>Stay in the loop</h4>
          <p>Get product updates & tips directly in your inbox.</p>

          <div className="subscribeBox">
            <input type="email" placeholder="Enter your email" />
            <button>Subscribe</button>
          </div>

          <div className="appBadges">
            <span>📱 App Store</span>
            <span>🤖 Play Store</span>
          </div>
        </div>

      </div>

      <div className="footerDivider"></div>

      <div className="footerBottomBig">
        <p>© 2026 Nexus. All rights reserved.</p>
        <div className="bottomLinks">
          <span>Privacy</span>
          <span>Terms</span>
          <span>Cookies</span>
        </div>
      </div>

    </footer>
  );
}