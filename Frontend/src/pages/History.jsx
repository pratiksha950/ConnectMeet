import { useContext, useEffect, useState } from "react";
import {
  ArrowForwardRounded,
  CalendarMonthRounded,
  HistoryRounded,
  VideocamRounded,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/authContext.js";

export default function History() {
  const { getHistoryOfUser, isAuthenticated } = useContext(AuthContext);
  const [meetings, setMeetings] = useState([]);
  const [isLoading, setIsLoading] = useState(() => isAuthenticated);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const fetchHistory = async () => {
      try {
        const history = await getHistoryOfUser();
        if (active) {
          setMeetings(Array.isArray(history) ? history : []);
          if (!Array.isArray(history)) setError("Meeting history could not be loaded.");
        }
      } catch (historyError) {
        if (active) setError(historyError?.message || "Meeting history could not be loaded.");
      } finally {
        if (active) setIsLoading(false);
      }
    };

    if (isAuthenticated) void fetchHistory();
    return () => { active = false; };
  }, [getHistoryOfUser, isAuthenticated]);

  const formatDate = (dateString) =>
    new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(dateString));

  return (
    <main className="history-page page-container">
      <div className="history-heading">
        <div>
          <span className="eyebrow eyebrow-soft">Your conversations</span>
          <h1>Meeting history</h1>
          <p>Pick up where you left off, or start a fresh conversation.</p>
        </div>
        <Link className="button button-primary" to="/home"><VideocamRounded />Start a meeting</Link>
      </div>

      {isLoading ? (
        <div className="history-state"><span className="button-spinner" />Loading your meetings…</div>
      ) : !isAuthenticated ? (
        <div className="history-empty">
          <span className="empty-icon"><HistoryRounded /></span>
          <h2>Sign in to see your history</h2>
          <p>Meeting history is available for signed-in accounts.</p>
          <Link className="button button-primary" to="/auth">Log in</Link>
        </div>
      ) : error ? (
        <div className="history-empty">
          <span className="empty-icon"><HistoryRounded /></span>
          <h2>We couldn’t load your meetings</h2>
          <p>{error}</p>
          <button className="button button-outline" type="button" onClick={() => window.location.reload()}>Try again</button>
        </div>
      ) : meetings.length === 0 ? (
        <div className="history-empty">
          <span className="empty-icon"><HistoryRounded /></span>
          <h2>No meetings just yet</h2>
          <p>Your saved meeting rooms will appear here after you join one.</p>
          <Link className="button button-primary" to="/home">Start your first meeting <ArrowForwardRounded /></Link>
        </div>
      ) : (
        <div className="history-list">
          {meetings.map((meeting) => (
            <article className="history-card" key={`${meeting._id || meeting.meetingCode}-${meeting.date}`}>
              <span className="history-card-icon"><VideocamRounded /></span>
              <div className="history-card-details">
                <h2>{meeting.meetingCode}</h2>
                <p><CalendarMonthRounded />{formatDate(meeting.date)}</p>
              </div>
              <button
                type="button"
                className="button button-outline"
                onClick={() => navigate(`/video-meet?room=${encodeURIComponent(meeting.meetingCode)}`)}
              >
                Rejoin <ArrowForwardRounded />
              </button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
