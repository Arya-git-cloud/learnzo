import { useState } from "react";
import { Link } from "react-router-dom";
import { contentApi, assessmentApi } from "../api/client";
import "./Learning.css";

type ContentResult = {
  session_id: string | null;
  topic: string;
  recommended_mode: { mode: string; score: number; reason: string } | null;
  mode_ranking: Array<{ mode: string; score: number; reason: string }>;
  content_by_mode: Record<string, Record<string, unknown>>;
  learner_profile: { learning_style: string; disability_type: string };
  blocked?: boolean;
  message?: string;
};

type AssessmentQuestion = {
  id: number;
  text: string;
  modality: "V" | "A" | "R" | "K";
};

const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 1,
    text: "Pictures, diagrams, or visual aids helped me understand this topic.",
    modality: "V",
  },
  {
    id: 2,
    text: "Listening or talking about this topic helped me understand it.",
    modality: "A",
  },
  {
    id: 3,
    text: "Reading or writing about this topic helped me understand it.",
    modality: "R",
  },
  {
    id: 4,
    text: "Doing actions or hands-on activities helped me understand this topic.",
    modality: "K",
  },
];

const MODE_LABELS: Record<string, string> = {
  visual: "Visual",
  auditory: "Auditory",
  reading: "Reading/Writing",
  kinesthetic: "Kinesthetic",
};

const MODE_ICONS: Record<string, string> = {
  visual: "👁️",
  auditory: "🔊",
  reading: "📖",
  kinesthetic: "✋",
};

export default function Learning() {
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState<ContentResult | null>(null);
  const [activeMode, setActiveMode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<number, number>>({});
  const [assessmentSubmitting, setAssessmentSubmitting] = useState(false);
  const [assessmentError, setAssessmentError] = useState("");
  const [assessmentCompleted, setAssessmentCompleted] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const t = topic.trim();
    if (t.length < 3) {
      setError("Type at least 3 characters.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    setActiveMode(null);
    setSessionId(null);
    setAssessmentAnswers({});
    setAssessmentCompleted(false);
    try {
      const data = await contentApi.adaptive(t);
      setResult(data);
       setSessionId(data.session_id);
      if (!data.blocked && data.recommended_mode) {
        setActiveMode(data.recommended_mode.mode);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not load content.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAssessmentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionId) {
      setAssessmentError("Session not found. Try searching for a topic again.");
      return;
    }
    // Require an answer for every question
    const missing = ASSESSMENT_QUESTIONS.filter((q) => assessmentAnswers[q.id] === undefined);
    if (missing.length > 0) {
      setAssessmentError("Please answer all questions before continuing.");
      return;
    }

    setAssessmentError("");
    setAssessmentSubmitting(true);
    try {
      await assessmentApi.submit(
        sessionId,
        ASSESSMENT_QUESTIONS.map((q) => ({
          question_id: q.id,
          modality: q.modality,
          weight: assessmentAnswers[q.id] ?? 0,
        })),
      );
      setAssessmentCompleted(true);
    } catch (err: unknown) {
      setAssessmentError(err instanceof Error ? err.message : "Could not submit assessment.");
    } finally {
      setAssessmentSubmitting(false);
    }
  }

  function renderContent(mode: string, content: Record<string, unknown>) {
    if (content.placeholder) {
      return <p className="learning-placeholder">Content generation in progress...</p>;
    }

    switch (mode) {
      case "visual":
        return (
          <div>
            {content.images && Array.isArray(content.images) && content.images.length > 0 ? (
              <div className="learning-visual-images">
                {content.images.slice(0, 5).map((img, idx) => (
                  <img key={idx} src={String(img)} alt={`${topic} visual ${idx + 1}`} className="learning-image" />
                ))}
              </div>
            ) : (
              <p>No images available for this topic.</p>
            )}
            {content.instruction != null && <p className="learning-instruction">{String(content.instruction)}</p>}
          </div>
        );
      case "auditory":
        return (
          <div>
            {content.text != null ? <p className="learning-text">{String(content.text)}</p> : null}
            <p className="learning-note">💡 This content can be read aloud or converted to audio.</p>
          </div>
        );
      case "reading":
        return (
          <div>
            {content.title != null && <h3>{String(content.title)}</h3>}
            {content.text != null && <p className="learning-text">{String(content.text)}</p>}
            {content.source != null && <p><small>Source: {String(content.source)}</small></p>}
          </div>
        );
      case "kinesthetic":
        return (
          <div>
            {content.activities && Array.isArray(content.activities) ? (
              <ul className="learning-activities">
                {content.activities.map((act, idx) => (
                  <li key={idx}>{String(act)}</li>
                ))}
              </ul>
            ) : (
              <p>Activities coming soon!</p>
            )}
          </div>
        );
      default:
        return <p>Content format not recognized.</p>;
    }
  }

  return (
    <div className="learning-page">
      <div className="learning-card">
        <h1 className="learning-title">Learn something new</h1>
        <p className="learning-subtitle">Search for a subject or topic. Content is adapted to your learning style.</p>
        <form onSubmit={handleSearch} className="learning-form">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="learning-input"
            placeholder="e.g. animals, numbers, plants"
            minLength={3}
            disabled={loading}
          />
          <button type="submit" className="learning-button" disabled={loading}>
            {loading ? "Loading…" : "Search"}
          </button>
        </form>
        {error && <p className="learning-error" role="alert">{error}</p>}
        {result && (
          <div className="learning-result">
            {result.blocked ? (
              <div className="learning-recommendation">
                <h2>We can&apos;t learn about this topic</h2>
                <p className="learning-meta">
                  {result.message || "This topic is not appropriate for Learnzo. Please choose something else to learn."}
                </p>
              </div>
            ) : (
              <>
                {result.recommended_mode && (
                  <div className="learning-recommendation">
                    <h2>
                      Recommended: {MODE_ICONS[result.recommended_mode.mode]}{" "}
                      {MODE_LABELS[result.recommended_mode.mode]}
                    </h2>
                    <p className="learning-meta">{result.recommended_mode.reason}</p>
                  </div>
                )}
                <div className="learning-modes-tabs">
                  {result.mode_ranking.map((rank) => {
                    const mode = rank.mode;
                    const isRecommended =
                      !!result.recommended_mode && mode === result.recommended_mode.mode;
                    const isActive = activeMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        className={`learning-mode-tab ${isRecommended ? "recommended" : ""} ${
                          isActive ? "active" : ""
                        }`}
                        onClick={() => setActiveMode(mode)}
                      >
                        {MODE_ICONS[mode]} {MODE_LABELS[mode]}
                        {isRecommended && " ⭐"}
                      </button>
                    );
                  })}
                </div>
                {activeMode && result.content_by_mode[activeMode] && (
                  <div className="learning-content-panel">
                    <h3>{MODE_LABELS[activeMode]} Content</h3>
                    {renderContent(activeMode, result.content_by_mode[activeMode])}
                  </div>
                )}
                <div className="learning-ranking-info">
                  <h3>Mode Ranking</h3>
                  <ul className="learning-ranking-list">
                    {result.mode_ranking.map((rank, idx) => (
                      <li key={rank.mode}>
                        {idx + 1}. {MODE_LABELS[rank.mode]} ({rank.score.toFixed(0)}%) – {rank.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        )}
        <p className="learning-back">
          {assessmentCompleted || !result || result.blocked ? (
            <Link to="/app">Back to dashboard</Link>
          ) : (
            <span>Complete the quick check below to continue.</span>
          )}
        </p>
        {result && !result.blocked && sessionId && (
          <div className="learning-result" style={{ marginTop: "1rem" }}>
            <div className="learning-recommendation">
              <h2>Quick check: How did this way of learning feel?</h2>
              <p className="learning-meta">
                Answer a few short questions so Learnzo can gently update your VARK profile. You can&apos;t skip this step.
              </p>
            </div>
            <form onSubmit={handleAssessmentSubmit} className="learning-assessment-form">
              {ASSESSMENT_QUESTIONS.map((q) => (
                <div key={q.id} className="learning-assessment-question">
                  <p>{q.text}</p>
                  <div className="learning-assessment-options">
                    {[
                      { label: "Not at all", value: 0 },
                      { label: "A little", value: 1 },
                      { label: "A lot", value: 2 },
                    ].map((opt) => (
                      <label key={opt.value}>
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          value={opt.value}
                          checked={assessmentAnswers[q.id] === opt.value}
                          onChange={() =>
                            setAssessmentAnswers((prev) => ({ ...prev, [q.id]: opt.value }))
                          }
                          disabled={assessmentSubmitting}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              {assessmentError && (
                <p className="learning-error" role="alert">
                  {assessmentError}
                </p>
              )}
              <button
                type="submit"
                className="learning-button"
                disabled={assessmentSubmitting}
              >
                {assessmentSubmitting ? "Submitting…" : "Finish quick check"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
