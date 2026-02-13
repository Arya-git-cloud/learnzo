import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { varkApi } from "../api/client";
import "./Vark.css";

type Question = { question_id: number; text: string; modality: string };

export default function Vark() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, "yes" | "no">>({});
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    varkApi.getQuestions().then((r) => setQuestions(r.questions)).catch(() => setError("Could not load questions."));
  }, []);

  const q = questions[current];
  const total = questions.length;
  const progress = total ? ((current + 1) / total) * 100 : 0;

  function handleAnswer(value: "yes" | "no") {
    if (!q) return;
    const nextAnswers = { ...answers, [q.question_id]: value };
    setAnswers(nextAnswers);
    if (current + 1 < total) setCurrent((c) => c + 1);
    else submitWithAnswers(nextAnswers);
  }

  async function submitWithAnswers(finalAnswers: Record<number, "yes" | "no">) {
    const responses = questions.map((qu) => ({
      question_id: qu.question_id,
      answer: finalAnswers[qu.question_id] ?? "no",
    }));
    setLoading(true);
    setError("");
    try {
      await varkApi.submit(responses);
      navigate("/app");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }


  if (error && !questions.length) {
    return (
      <div className="vark-page">
        <div className="vark-card">
          <p className="vark-error">{error}</p>
          <button type="button" className="vark-button" onClick={() => navigate("/app")}>
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!q) {
    return (
      <div className="vark-page">
        <div className="vark-card">
          <p>Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="vark-page">
      <div className="vark-card">
        <div className="vark-progress-bar">
          <div className="vark-progress-fill" style={{ width: progress + "%" }} />
        </div>
        <p className="vark-step">
          Question {current + 1} of {total}
        </p>
        <h2 className="vark-question">{q.text}</h2>
        <div className="vark-buttons">
          <button
            type="button"
            className="vark-option vark-yes"
            onClick={() => handleAnswer("yes")}
            disabled={loading}
          >
            Yes
          </button>
          <button
            type="button"
            className="vark-option vark-no"
            onClick={() => handleAnswer("no")}
            disabled={loading}
          >
            No
          </button>
        </div>
        {error && <p className="vark-error" role="alert">{error}</p>}
      </div>
    </div>
  );
}
