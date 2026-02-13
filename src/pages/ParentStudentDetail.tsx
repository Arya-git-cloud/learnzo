import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { parentApi } from "../api/client";
import VarkDistributionChart from "../components/VarkDistributionChart";
import "./Dashboard.css";

type Detail = {
  learner_id: string;
  name: string | null;
  age: number | null;
  disability_type: string | null;
  learning_style: string | null;
  vark_scores: Record<string, number> | null;
  sessions_count: number;
  interactions_count: number;
  recent_sessions: Array<{ id: string; topic: string; learning_style: string | null; instruction_type: string | null; created_at: string | null }>;
};

export default function ParentStudentDetail() {
  const { learnerId } = useParams<{ learnerId: string }>();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!learnerId) return;
    parentApi.getChild(learnerId).then(setDetail).catch(() => setError("Could not load child.")).finally(() => setLoading(false));
  }, [learnerId]);

  if (loading) return <div className="dashboard-page"><div className="dashboard-card"><p>Loading…</p></div></div>;
  if (error || !detail) return <div className="dashboard-page"><div className="dashboard-card"><p>{error || "Not found."}</p><Link to="/app/parent">Back</Link></div></div>;

  const varkDistribution = detail.vark_scores
    ? { V: detail.vark_scores.V ?? 0, A: detail.vark_scores.A ?? 0, R: detail.vark_scores.R ?? 0, K: detail.vark_scores.K ?? 0 }
    : { V: 0, A: 0, R: 0, K: 0 };

  return (
    <div className="dashboard-page">
      <div className="dashboard-card">
        <p><Link to="/app/parent">Back to My Child</Link></p>
        <h1 className="dashboard-title">{detail.name || "Child"}</h1>
        <p className="dashboard-greeting">Age: {detail.age ?? "—"} | Disability: {detail.disability_type ?? "—"} | Learning style: {detail.learning_style ?? "—"}</p>
        {detail.vark_scores && (
          <div className="dashboard-section">
            <h2>VARK scores</h2>
            <p>V: {detail.vark_scores.V} | A: {detail.vark_scores.A} | R: {detail.vark_scores.R} | K: {detail.vark_scores.K}</p>
            <VarkDistributionChart distribution={varkDistribution} title="VARK Score Distribution" />
          </div>
        )}
        <div className="dashboard-section">
          <h2>Activity</h2>
          <p>Sessions: {detail.sessions_count} | Interactions: {detail.interactions_count}</p>
        </div>
        {detail.recent_sessions.length > 0 && (
          <div className="dashboard-section">
            <h2>Recent sessions</h2>
            <ul className="dashboard-list">
              {detail.recent_sessions.map((s) => (
                <li key={s.id}><strong>{s.topic}</strong> – {s.instruction_type}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
