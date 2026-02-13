import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { learnersApi, sessionsApi, varkApi } from "../api/client";
import "./Dashboard.css";

type Profile = {
  learner_id: string;
  name: string | null;
  age: number | null;
  disability_type: string | null;
  learning_style: string | null;
  onboarding_complete: boolean;
  vark_completed: boolean;
};

type Session = {
  id: string;
  topic: string;
  learning_style: string;
  instruction_type: string;
  created_at: string | null;
};

export default function StudentDashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [varkResult, setVarkResult] = useState<{ learning_style: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      learnersApi.getMe().then(setProfile).catch(() => { setProfile(null); setError("Could not load profile."); }),
      sessionsApi.getHistory().then(setSessions).catch(() => setSessions([])),
      varkApi.getResult().then(setVarkResult).catch(() => setVarkResult(null)),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-card"><p>Loading…</p></div>
      </div>
    );
  }

  const styleNames: Record<string, string> = {
    V: "Visual",
    A: "Auditory",
    R: "Reading/Writing",
    K: "Kinesthetic",
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-card">
        <h1 className="dashboard-title">My learning</h1>
        {error && <p className="dashboard-error" role="alert">{error}</p>}
        {profile && (
          <>
            <p className="dashboard-greeting">Hello, {profile.name || "there"}!</p>
            {!profile.onboarding_complete && (
              <Link to="/app/onboarding" className="dashboard-cta">
                Complete your profile
              </Link>
            )}
            {profile.onboarding_complete && !profile.vark_completed && (
              <Link to="/app/vark" className="dashboard-cta">
                Take the learning style quiz (VARK)
              </Link>
            )}
            {profile.vark_completed && varkResult && (
              <div className="dashboard-section">
                <h2>Your learning style</h2>
                <p className="dashboard-vark">{styleNames[varkResult.learning_style] || varkResult.learning_style}</p>
              </div>
            )}
            <div className="dashboard-section">
              <h2>Learn something new</h2>
              <Link to="/app/learn" className="dashboard-cta">
                Search for a topic
              </Link>
            </div>
            {sessions.length > 0 && (
              <div className="dashboard-section">
                <h2>Recent activity</h2>
                <ul className="dashboard-list">
                  {sessions.slice(0, 10).map((s) => (
                    <li key={s.id}>
                      <strong>{s.topic}</strong> – {s.instruction_type}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
