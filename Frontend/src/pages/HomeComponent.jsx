import { useContext, useState } from "react";
import {
  ArrowForwardRounded,
  ContentCopyRounded,
  HistoryRounded,
  LogoutRounded,
  PersonRounded,
  VideocamRounded,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/authContext.js";

const createMeetingCode = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function HomeComponent() {
  const navigate = useNavigate();
  const [meetingCode, setMeetingCode] = useState("");
  const [error, setError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const { addToUserHistory, handleLogout, isAuthenticated, userData } = useContext(AuthContext);
  const displayName = userData?.name || userData?.username;
  const initials = displayName?.trim()?.[0]?.toUpperCase() || (isAuthenticated ? "C" : "G");

  const openMeeting = async (roomId) => {
    setError("");
    if (isAuthenticated) {
      try {
        await addToUserHistory(roomId);
      } catch (historyError) {
        setError(historyError?.message || "We couldn't save this meeting to your history.");
        return;
      }
    }
    navigate(`/video-meet?room=${encodeURIComponent(roomId)}`);
  };

  const joinMeeting = (event) => {
    event.preventDefault();
    const roomId = meetingCode.trim();
    if (!roomId) {
      setError("Enter a meeting ID, or start an instant meeting.");
      return;
    }
    void openMeeting(roomId);
  };

  const createMeeting = async () => {
    setIsCreating(true);
    try {
      await openMeeting(createMeetingCode());
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <main className="account-page page-container">
      <section className="account-welcome">
        <div>
          <span className="eyebrow eyebrow-soft">{isAuthenticated ? "Your ConnectMeet space" : "No account needed"}</span>
          <h1>{isAuthenticated ? `Welcome${displayName ? `, ${displayName}` : " back"}.` : "Let’s get together."}</h1>
          <p>Start a new conversation or join your people with a meeting ID.</p>
        </div>
        <div className="welcome-decoration"><VideocamRounded /></div>
      </section>

      <div className="account-grid">
        <section className="meeting-panel">
          <div className="panel-heading">
            <span className="panel-icon"><VideocamRounded /></span>
            <div><h2>Start or join a meeting</h2><p>Your next conversation is just a moment away.</p></div>
          </div>
          <button type="button" className="button button-primary create-meeting-button" onClick={createMeeting} disabled={isCreating}>
            <VideocamRounded /> {isCreating ? "Creating your room…" : "Start an instant meeting"}
            {!isCreating && <ArrowForwardRounded />}
          </button>
          <div className="form-divider"><span>or join with a code</span></div>
          <form className="join-meeting-form" onSubmit={joinMeeting}>
            <label htmlFor="account-meeting-code">Meeting ID</label>
            <div className="meeting-code-control">
              <input
                id="account-meeting-code"
                value={meetingCode}
                onChange={(event) => { setMeetingCode(event.target.value); setError(""); }}
                placeholder="Paste or type a meeting ID"
              />
              <button type="submit">Join <ArrowForwardRounded /></button>
            </div>
          </form>
          {error && <p className="form-message form-message-error" role="alert">{error}</p>}
          <p className="guest-note"><ContentCopyRounded /> You can join as a guest. Meeting history is saved when you’re signed in.</p>
        </section>

        <aside className="profile-panel">
          <span className="eyebrow eyebrow-soft">Your account</span>
          <div className="profile-avatar">{initials}</div>
          <h2>{displayName || (isAuthenticated ? "ConnectMeet member" : "Guest access")}</h2>
          <p>{isAuthenticated ? "Your meetings and account details" : "You can join a call without creating an account."}</p>
          <div className="profile-details">
            <span><PersonRounded />{displayName || (isAuthenticated ? "Signed in" : "Guest")}</span>
            {isAuthenticated && userData?.username && <span className="profile-username">@{userData.username}</span>}
          </div>
          {isAuthenticated ? (
            <div className="profile-actions">
              <Link className="button button-outline" to="/history"><HistoryRounded />Meeting history</Link>
              <button className="button button-quiet" type="button" onClick={handleLogout}><LogoutRounded />Log out</button>
            </div>
          ) : (
            <Link className="button button-outline" to="/auth?mode=register">Create a free account <ArrowForwardRounded /></Link>
          )}
        </aside>
      </div>
    </main>
  );
}

export default HomeComponent;
