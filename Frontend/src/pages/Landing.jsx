import { useEffect, useState } from "react";
import {
  ArrowForwardRounded,
  BoltRounded,
  CheckCircleRounded,
  DevicesRounded,
  GroupsRounded,
  HdRounded,
  LinkRounded,
  LockRounded,
  MicRounded,
  MoreHorizRounded,
  PresentToAllRounded,
  SecurityRounded,
  VideocamRounded,
} from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";

const highlights = [
  { icon: <SecurityRounded />, label: "Secure & private" },
  { icon: <BoltRounded />, label: "Fast connection" },
  { icon: <GroupsRounded />, label: "Meet anyone" },
];

const features = [
  {
    icon: <HdRounded />,
    title: "HD quality",
    description: "See every smile and hear every word in crisp, clear quality.",
  },
  {
    icon: <DevicesRounded />,
    title: "Join from anywhere",
    description: "Meet from your laptop, tablet, or phone with one simple link.",
  },
  {
    icon: <LockRounded />,
    title: "Privacy comes first",
    description: "Private meeting rooms keep your conversations with your people.",
  },
  {
    icon: <GroupsRounded />,
    title: "Collaborate better",
    description: "Bring your team together to share ideas and get things done.",
  },
];

const reasons = [
  ["One link, no friction", "Jump into a conversation without complicated setup."],
  ["Made for real connection", "Thoughtful tools keep the focus on your people."],
  ["Your meetings, your way", "Start a new room or join with a meeting code."],
  ["Works where you do", "Connect from modern desktop and mobile browsers."],
];

function ConferencePreview() {
  return (
    <div className="conference-preview" aria-label="Illustration of a ConnectMeet video call">
      <div className="preview-glow" />
      <div className="preview-window">
        <div className="preview-topbar">
          <div className="window-dots" aria-hidden="true"><i /><i /><i /></div>
          <span className="preview-meeting-title"><span /> Weekly team catch-up</span>
          <span className="preview-secure"><LockRounded /></span>
        </div>
        <div className="preview-grid">
          <div className="preview-person preview-person-one">
            <div className="avatar avatar-rose">G1</div><span>Guest 01</span>
          </div>
          <div className="preview-person preview-person-two">
            <div className="avatar avatar-lilac">G2</div><span>Guest 02</span>
          </div>
          <div className="preview-person preview-person-three">
            <div className="avatar avatar-peach">G3</div><span>Guest 03</span>
          </div>
          <div className="preview-person preview-person-four">
            <div className="avatar avatar-mint">Y</div><span>You</span>
            <span className="preview-speaking" />
          </div>
        </div>
        <div className="preview-controls">
          <span><MicRounded /></span>
          <span><VideocamRounded /></span>
          <span><PresentToAllRounded /></span>
          <span><MoreHorizRounded /></span>
          <span className="preview-end-call"><VideocamRounded /></span>
        </div>
      </div>
      <div className="preview-floating-card"><span className="floating-live-dot" /> Everyone can hear you</div>
      <div className="preview-floating-icon"><GroupsRounded /></div>
    </div>
  );
}

export default function Landing() {
  const [meetingCode, setMeetingCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const revealItems = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const joinMeeting = (event) => {
    event.preventDefault();
    const code = meetingCode.trim();
    if (!code) {
      setJoinError("Enter a meeting ID to continue.");
      return;
    }
    navigate(`/video-meet?room=${encodeURIComponent(code)}`);
  };

  return (
    <main className="landing-page">
      <section className="hero-section">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="hero-content page-container">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> HD crystal-clear video calls</span>
            <h1 className="hero-title">
              ConnectMeet
              <span>Anytime, <em>Anywhere.</em></span>
            </h1>
            <p className="hero-description">
              High-quality video calls with your friends, family &amp; team.
              Fast, secure, and made to feel effortless.
            </p>
            <div className="hero-highlights">
              {highlights.map((item) => (
                <span key={item.label}>{item.icon}{item.label}</span>
              ))}
            </div>
            <div className="hero-actions">
              <Link className="button button-primary hero-primary" to="/auth?mode=register">
                <VideocamRounded /> Get started <ArrowForwardRounded className="button-arrow" />
              </Link>
              <Link className="button button-outline hero-secondary" to="/home">
                <LinkRounded /> Join a meeting
              </Link>
            </div>
            <form className="meeting-code-form" onSubmit={joinMeeting}>
              <label htmlFor="landing-meeting-code">Have a meeting ID?</label>
              <div className="meeting-code-control">
                <input
                  id="landing-meeting-code"
                  value={meetingCode}
                  onChange={(event) => { setMeetingCode(event.target.value); setJoinError(""); }}
                  placeholder="Enter your meeting ID"
                  aria-describedby={joinError ? "meeting-code-error" : undefined}
                />
                <button type="submit">Join <ArrowForwardRounded /></button>
              </div>
              {joinError && <p className="form-message form-message-error" id="meeting-code-error">{joinError}</p>}
            </form>
            <p className="hero-note"><CheckCircleRounded /> No downloads. Just great conversations.</p>
          </div>
          <div className="hero-art">
            <ConferencePreview />
          </div>
        </div>
        <div className="hero-bottom-wave" />
      </section>

      <section className="feature-strip page-container" id="features" aria-label="ConnectMeet features">
        {features.map((feature, index) => (
          <article className="feature-card reveal" data-reveal key={feature.title} style={{ "--reveal-delay": `${index * 90}ms` }}>
            <div className="feature-icon">{feature.icon}</div>
            <div><h2>{feature.title}</h2><p>{feature.description}</p></div>
          </article>
        ))}
      </section>

      <section className="section-block why-section">
        <div className="page-container">
          <div className="section-heading reveal" data-reveal>
            <span className="eyebrow eyebrow-soft">A better way to meet</span>
            <h2>More connection.<br /><em>Less complication.</em></h2>
            <p>Everything you need for a thoughtful, reliable video call—nothing you don’t.</p>
          </div>
          <div className="reason-grid">
            {reasons.map(([title, description], index) => (
              <article className="reason-card reveal" data-reveal key={title} style={{ "--reveal-delay": `${index * 90}ms` }}>
                <span className="reason-number">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{description}</p>
                <ArrowForwardRounded />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="how-section section-block">
        <div className="page-container how-layout">
          <div className="section-heading reveal" data-reveal>
            <span className="eyebrow eyebrow-soft">Simple by design</span>
            <h2>Three steps to<br /><em>face-to-face.</em></h2>
            <p>Starting a conversation should be the easiest part of your day.</p>
            <Link className="text-link" to="/home">Start a meeting <ArrowForwardRounded /></Link>
          </div>
          <div className="steps-list">
            {[
              ["01", "Create an account or join as a guest", "Choose what works for you. No account is needed to join a call."],
              ["02", "Create a room or enter an ID", "Start a fresh meeting or use the code someone shared with you."],
              ["03", "Connect and collaborate", "Say hello, share ideas, and enjoy being together."],
            ].map(([number, title, description], index) => (
              <article className="step-card reveal" data-reveal key={number} style={{ "--reveal-delay": `${index * 100}ms` }}>
                <span className="step-number">{number}</span>
                <div><h3>{title}</h3><p>{description}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="final-cta page-container reveal" data-reveal>
        <div className="cta-pattern" />
        <div className="cta-content">
          <span className="eyebrow eyebrow-on-dark">Your next conversation is one click away</span>
          <h2>Ready to connect<br />with everyone?</h2>
          <p>Start your next conversation with ConnectMeet. Simple, secure, and seamless video meetings.</p>
          <Link className="button button-light" to="/home">Start meeting <ArrowForwardRounded /></Link>
        </div>
        <div className="cta-mark"><VideocamRounded /></div>
      </section>
    </main>
  );
}
