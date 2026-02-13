import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { teacherApi, analyticsApi } from "../api/client";
import EngagementChart from "../components/EngagementChart";
import VarkDistributionChart from "../components/VarkDistributionChart";
import "./Dashboard.css";

type Student = {
  learner_id: string;
  name: string | null;
  age: number | null;
  disability_type: string | null;
  learning_style: string | null;
  onboarding_complete: boolean;
  vark_completed: boolean;
};

type AggregateEngagement = {
  total_students: number;
  engagement_distribution: { high: number; medium: number; low: number };
  avg_engagement: number;
  students: Array<{ learner_id: string; name: string; score: number }>;
};

type VarkDistribution = {
  total_students: number;
  vark_distribution: { V: number; A: number; R: number; K: number };
};

export default function TeacherDashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [aggregateEngagement, setAggregateEngagement] = useState<AggregateEngagement | null>(null);
  const [varkDistribution, setVarkDistribution] = useState<VarkDistribution | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      teacherApi.listStudents().then((r) => setStudents(r.students)).catch(() => setError("Could not load students.")),
      analyticsApi.getAggregateEngagement().then(setAggregateEngagement).catch(() => setAggregateEngagement(null)),
      analyticsApi.getVarkDistribution().then(setVarkDistribution).catch(() => setVarkDistribution(null)),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="dashboard-page"><div className="dashboard-card"><p>Loading…</p></div></div>;

  return (
    <div className="dashboard-page">
      <div className="dashboard-card">
        <h1 className="dashboard-title">Students</h1>
        {error && <p className="dashboard-error" role="alert">{error}</p>}
        <p className="dashboard-greeting">View progress and learning styles. Read-only.</p>
        {aggregateEngagement && aggregateEngagement.total_students > 0 && (
          <div className="dashboard-section">
            <h2>Engagement Overview</h2>
            <p>Average engagement: {aggregateEngagement.avg_engagement.toFixed(0)}%</p>
            <EngagementChart
              data={[
                { name: "High (≥70%)", value: aggregateEngagement.engagement_distribution.high, color: "#2d8b5c" },
                { name: "Medium (40-69%)", value: aggregateEngagement.engagement_distribution.medium, color: "#f59e0b" },
                { name: "Low (<40%)", value: aggregateEngagement.engagement_distribution.low, color: "#c53030" },
              ]}
              title="Student Engagement Distribution"
            />
          </div>
        )}
        {varkDistribution && varkDistribution.total_students > 0 && (
          <div className="dashboard-section">
            <VarkDistributionChart distribution={varkDistribution.vark_distribution} title="VARK Learning Style Distribution" />
          </div>
        )}
        {students.length === 0 ? (
          <p>No students yet.</p>
        ) : (
          <ul className="dashboard-list">
            {students.map((s) => (
              <li key={s.learner_id}>
                <strong>{s.name || "No name"}</strong> (age {s.age ?? "—"}) – {s.disability_type ?? "—"} – VARK: {s.vark_completed ? (s.learning_style ?? "—") : "Not done"}
                <Link to={"/app/teacher/" + s.learner_id} className="dashboard-cta" style={{ marginLeft: "0.5rem", padding: "0.4rem 0.8rem", fontSize: "0.9rem" }}>View</Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
