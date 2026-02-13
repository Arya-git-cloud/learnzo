import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { parentApi } from "../api/client";
import "./Dashboard.css";

type Child = {
  learner_id: string;
  name: string | null;
  age: number | null;
  disability_type: string | null;
  learning_style: string | null;
  vark_completed: boolean;
};

export default function ParentDashboard() {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    parentApi.getChildren().then((r) => setChildren(r.children)).catch(() => setError("Could not load children.")).finally(() => setLoading(false));
  }, []);
  if (loading) return <div className="dashboard-page"><div className="dashboard-card"><p>Loading…</p></div></div>;

  const styleNames: Record<string, string> = {
    V: "Visual",
    A: "Auditory",
    R: "Reading/Writing",
    K: "Kinesthetic",
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-card">
        <h1 className="dashboard-title">My Child&apos;s Progress</h1>
        {error && <p className="dashboard-error" role="alert">{error}</p>}
        <p className="dashboard-greeting">View your child&apos;s learning style and progress. Read-only.</p>
        {children.length === 0 ? (
          <p>No linked children. Contact your administrator to link your account to your child.</p>
        ) : (
          <>
            {children.length === 1 && (
              <div className="dashboard-section">
                <h2>VARK Learning Style</h2>
                <p className="dashboard-vark">
                  {children[0].vark_completed
                    ? ((styleNames[children[0].learning_style ?? ""] || children[0].learning_style) ?? "—")
                    : "Assessment not completed yet"}
                </p>
              </div>
            )}
            <ul className="dashboard-list">
              {children.map((c) => (
                <li key={c.learner_id}>
                  <strong>{c.name ?? "No name"}</strong> (age {c.age ?? "—"}) – {c.disability_type ?? "—"} – VARK: {c.vark_completed ? ((styleNames[c.learning_style ?? ""] || c.learning_style) ?? "—") : "Not done"}
                  <Link to={"/app/parent/" + c.learner_id} className="dashboard-cta" style={{ marginLeft: "0.5rem", padding: "0.4rem 0.8rem", fontSize: "0.9rem" }}>View details</Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
