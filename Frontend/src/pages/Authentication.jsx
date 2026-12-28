import { useContext, useState } from "react";
import {
  ArrowForwardRounded,
  CheckCircleRounded,
  LockRounded,
  VisibilityOffRounded,
  VisibilityRounded,
  VideocamRounded,
} from "@mui/icons-material";
import { Link, useSearchParams } from "react-router-dom";
import { AuthContext } from "../contexts/authContext.js";

export function Authentication() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [formState, setFormState] = useState(searchParams.get("mode") === "register" ? 1 : 0);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { handleRegister, handleLogin } = useContext(AuthContext);

  const chooseMode = (mode) => {
    setFormState(mode);
    setError("");
    setMessage("");
    setSearchParams(mode === 1 ? { mode: "register" } : {}, { replace: true });
  };

  const handleAuth = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setError("");
    setMessage("");

    if (!username.trim() || !password) {
      setError("Enter your username and password to continue.");
      return;
    }
    if (formState === 1 && !name.trim()) {
      setError("Enter your name to create an account.");
      return;
    }
    if (formState === 1 && password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (formState === 0) {
        await handleLogin(username.trim(), password);
      } else {
        const result = await handleRegister(name.trim(), username.trim(), password);
        setPassword("");
        setConfirmPassword("");
        setFormState(0);
        setSearchParams({}, { replace: true });
        setMessage(result || "Your account is ready. Sign in to continue.");
      }
    } catch (authError) {
      setError(authError?.message || "We couldn't complete that request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isRegistering = formState === 1;

  return (
    <main className="auth-page">
      <div className="auth-orb auth-orb-one" />
      <div className="auth-orb auth-orb-two" />
      <section className="auth-layout">
        <div className="auth-intro">
          <Link className="brand auth-brand" to="/">
            <span className="brand-mark"><VideocamRounded /></span>
            <span>Connect<span className="brand-accent">Meet</span></span>
          </Link>
          <span className="eyebrow eyebrow-soft">A little closer, wherever you are</span>
          <h1>{isRegistering ? "Make room for\nmore connection." : "Good to see\nyou again."}</h1>
          <p>Bring your favorite people together with simple, reliable video calls.</p>
          <div className="auth-promise"><LockRounded /><span>Private rooms, made for your conversations.</span></div>
          <div className="auth-decoration" aria-hidden="true">
            <span className="auth-avatar auth-avatar-one">C</span>
            <span className="auth-avatar auth-avatar-two">M</span>
            <span className="auth-avatar auth-avatar-three">J</span>
            <span className="auth-avatar auth-avatar-four"><VideocamRounded /></span>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-card-heading">
            <span className="auth-card-icon"><VideocamRounded /></span>
            <span className="eyebrow eyebrow-soft">{isRegistering ? "Start connecting" : "Welcome back"}</span>
            <h2>{isRegistering ? "Create your account" : "Sign in to ConnectMeet"}</h2>
            <p>{isRegistering ? "Your next great conversation starts here." : "Pick up right where your people are."}</p>
          </div>

          <div className="auth-mode-switch" role="tablist" aria-label="Account action">
            <button type="button" className={!isRegistering ? "active" : ""} onClick={() => chooseMode(0)} role="tab" aria-selected={!isRegistering}>
              Log in
            </button>
            <button type="button" className={isRegistering ? "active" : ""} onClick={() => chooseMode(1)} role="tab" aria-selected={isRegistering}>
              Create account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleAuth}>
            {isRegistering && (
              <label className="field-label">
                Your name
                <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="How should we call you?" required />
              </label>
            )}
            <label className="field-label">
              Username
              <input
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your username"
                required
              />
            </label>
            <label className="field-label">
              Password
              <span className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegistering ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <VisibilityOffRounded /> : <VisibilityRounded />}
                </button>
              </span>
            </label>
            {isRegistering && (
              <label className="field-label">
                Confirm password
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter your password again"
                  required
                />
              </label>
            )}
            {error && <p className="form-message form-message-error" role="alert">{error}</p>}
            {message && <p className="form-message form-message-success" role="status"><CheckCircleRounded />{message}</p>}
            <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? <span className="button-spinner" /> : null}
              {isSubmitting ? "Please wait…" : isRegistering ? "Create account" : "Log in"}
              {!isSubmitting && <ArrowForwardRounded />}
            </button>
          </form>

          <p className="auth-footer-copy">
            {isRegistering ? "Already have an account?" : "New to ConnectMeet?"}{" "}
            <button type="button" onClick={() => chooseMode(isRegistering ? 0 : 1)}>
              {isRegistering ? "Log in" : "Create an account"}
            </button>
          </p>
          <p className="auth-guest-link">Just joining a call? <Link to="/home">Continue as a guest</Link></p>
        </div>
      </section>
    </main>
  );
}
