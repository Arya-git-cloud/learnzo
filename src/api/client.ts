const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function getToken(): string | null {
  return localStorage.getItem("learnzo_token");
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) (headers as Record<string, string>)["Authorization"] = "Bearer " + token;

  const res = await fetch(API_BASE + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail || res.status);
    throw new Error(msg);
  }
  return data as T;
}

export const authApi = {
  register: (email: string, password: string, role: "student" | "teacher" | "parent" = "student") =>
    api<{ message: string; role: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, role }),
    }),
  login: (email: string, password: string) =>
    api<{ access_token: string; token_type: string; role?: string; has_learner?: boolean }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
};

export const learnersApi = {
  getDisabilityTypes: () => api<{ disability_types: string[] }>("/learners/disability-types"),
  onboarding: (name: string, age: number, disability_type: string) =>
    api<{ learner_id: string; message: string }>("/learners/onboarding", {
      method: "POST",
      body: JSON.stringify({ name, age, disability_type }),
    }),
  getMe: () =>
    api<{
      learner_id: string;
      name: string | null;
      age: number | null;
      disability_type: string | null;
      learning_style: string | null;
      onboarding_complete: boolean;
      vark_completed: boolean;
    }>("/learners/me"),
};

export const varkApi = {
  getQuestions: () =>
    api<{ questions: { question_id: number; text: string; modality: string }[] }>("/vark/questions"),
  submit: (responses: { question_id: number; answer: "yes" | "no" }[]) =>
    api<{ status: string; scores: Record<string, number>; learning_style: string }>("/vark/submit", {
      method: "POST",
      body: JSON.stringify({ responses }),
    }),
  getResult: () =>
    api<{ learning_style: string; scores?: Record<string, number> }>("/vark/result"),
};

export const contentApi = {
  adaptive: (topic: string) =>
    api<{
      session_id: string | null;
      topic: string;
      recommended_mode: { mode: string; score: number; reason: string } | null;
      mode_ranking: Array<{ mode: string; score: number; reason: string }>;
      content_by_mode: Record<string, Record<string, unknown>>;
      learner_profile: { learning_style: string; disability_type: string };
      blocked?: boolean;
      message?: string;
    }>("/content/adaptive?topic=" + encodeURIComponent(topic)),
};

export const sessionsApi = {
  getHistory: () =>
    api<Array<{ id: string; topic: string; learning_style: string; instruction_type: string; created_at: string | null }>>("/sessions/history"),
};

export const teacherApi = {
  listStudents: () =>
    api<{
      students: Array<{
        learner_id: string;
        name: string | null;
        age: number | null;
        disability_type: string | null;
        learning_style: string | null;
        onboarding_complete: boolean;
        vark_completed: boolean;
      }>;
    }>("/teacher/students"),
  getStudent: (learnerId: string) =>
    api<{
      learner_id: string;
      name: string | null;
      age: number | null;
      disability_type: string | null;
      learning_style: string | null;
      vark_scores: Record<string, number> | null;
      sessions_count: number;
      interactions_count: number;
      recent_sessions: Array<{ id: string; topic: string; learning_style: string | null; instruction_type: string | null; created_at: string | null }>;
    }>("/teacher/students/" + learnerId),
};

export const parentApi = {
  getChildren: () =>
    api<{
      children: Array<{
        learner_id: string;
        name: string | null;
        age: number | null;
        disability_type: string | null;
        learning_style: string | null;
        vark_completed: boolean;
      }>;
    }>("/parent/children"),
  getChild: (learnerId: string) =>
    api<{
      learner_id: string;
      name: string | null;
      age: number | null;
      disability_type: string | null;
      learning_style: string | null;
      vark_scores: Record<string, number> | null;
      sessions_count: number;
      interactions_count: number;
      recent_sessions: Array<{ id: string; topic: string; learning_style: string | null; instruction_type: string | null; created_at: string | null }>;
    }>("/parent/children/" + learnerId),
};

export const analyticsApi = {
  getLearnerVarkScores: (learnerId: string) =>
    api<{
      learner_id: string;
      learner_name: string | null;
      learning_style: string | null;
      vark_scores: { V: number; A: number; R: number; K: number };
      updated_at: string | null;
    }>("/analytics/vark/" + learnerId),
  getVarkDistribution: () =>
    api<{
      total_students: number;
      vark_distribution: { V: number; A: number; R: number; K: number };
      students: Array<{
        learner_id: string;
        name: string | null;
        learning_style: string | null;
        vark_scores: { V: number; A: number; R: number; K: number };
      }>;
    }>("/analytics/vark/aggregate/distribution"),
  getLearnerEngagement: (learnerId: string, lookbackDays?: number) =>
    api<{
      learner_id: string;
      learner_name: string | null;
      overall_score: number;
      session_duration_score: number;
      interaction_frequency_score: number;
      completion_score: number;
      feedback_score: number;
      breakdown: Record<string, number>;
    }>("/analytics/engagement/" + learnerId + (lookbackDays ? `?lookback_days=${lookbackDays}` : "")),
  getAggregateEngagement: (lookbackDays?: number) =>
    api<{
      total_students: number;
      engagement_distribution: { high: number; medium: number; low: number };
      avg_engagement: number;
      students: Array<{ learner_id: string; name: string; score: number }>;
    }>("/analytics/engagement/aggregate" + (lookbackDays ? `?lookback_days=${lookbackDays}` : "")),
};

export const assessmentApi = {
  submit: (
    sessionId: string,
    items: { question_id: number; modality: "V" | "A" | "R" | "K"; weight: number }[],
  ) =>
    api<{
      learner_id: string;
      session_id: string;
      topic: string;
      deltas: { V: number; A: number; R: number; K: number };
      vark_scores: { V: number; A: number; R: number; K: number };
      learning_style: string;
      updated_at: string | null;
    }>("/assessments", {
      method: "POST",
      body: JSON.stringify({ session_id: sessionId, items }),
    }),
};
