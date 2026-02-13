import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { learnersApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import "./Onboarding.css";

const LABELS: Record<string, string> = {
  adhd: "ADHD",
  autism: "Autism",
  dyslexia: "Dyslexia",
  dyspraxia: "Dyspraxia",
  dyscalculia: "Dyscalculia",
  apd: "APD (Auditory Processing)",
  ocd: "OCD",
  tourette: "Tourette",
  intellectual_disability: "Intellectual disability",
  spd: "SPD (Sensory Processing)",
};

export default function Onboarding() {
  const navigate = useNavigate();
  const { setHasLearner } = useAuth();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [disabilityType, setDisabilityType] = useState("");
  const [options, setOptions] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    learnersApi.getDisabilityTypes().then((r) => setOptions(r.disability_types)).catch(() => setOptions([]));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const ageNum = parseInt(age, 10);
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (isNaN(ageNum) || ageNum < 3 || ageNum > 25) {
      setError("Age must be between 3 and 25.");
      return;
    }
    if (!disabilityType) {
      setError("Please choose a disability type.");
      return;
    }
    setLoading(true);
    try {
      await learnersApi.onboarding(name.trim(), ageNum, disabilityType);
      setHasLearner(true);
      navigate("/app/vark");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="onboarding-page">
      <div className="onboarding-card">
        <h1 className="onboarding-title">Tell us about you</h1>
        <p className="onboarding-subtitle">We use this to make learning better for you.</p>
        <form onSubmit={handleSubmit} className="onboarding-form">
          <label className="onboarding-label">Your name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="onboarding-input"
            placeholder="e.g. Sam"
            maxLength={100}
          />
          <label className="onboarding-label">Your age</label>
          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="onboarding-input"
            min={3}
            max={25}
            placeholder="e.g. 10"
          />
          <label className="onboarding-label">Disability type (choose one)</label>
          <select
            value={disabilityType}
            onChange={(e) => setDisabilityType(e.target.value)}
            className="onboarding-select"
            required
            aria-label="Disability type"
          >
            <option value="">Choose one…</option>
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {LABELS[opt] || opt}
              </option>
            ))}
          </select>
          {error && <p className="onboarding-error" role="alert">{error}</p>}
          <button type="submit" className="onboarding-button" disabled={loading}>
            {loading ? "Saving…" : "Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}
