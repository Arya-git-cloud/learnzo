import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Register from "./pages/Register";
import Login from "./pages/Login";
import AppLayout from "./pages/AppLayout";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import ParentDashboard from "./pages/ParentDashboard";
import Onboarding from "./pages/Onboarding";
import Vark from "./pages/Vark";
import Learning from "./pages/Learning";
import TeacherStudentDetail from "./pages/TeacherStudentDetail";
import ParentStudentDetail from "./pages/ParentStudentDetail";
import "./App.css";

function ProtectedApp() {
  const { auth } = useAuth();
  const loc = useLocation();
  if (!auth.ready) return <div className="app-loading">Loading…</div>;
  if (!auth.token) return <Navigate to="/login" replace />;

  const isTeacher = auth.role === "teacher";
  const isParent = auth.role === "parent";
  const isStudent = auth.role === "student";
  const isOnboarding = loc.pathname.endsWith("/onboarding");
  if (isStudent && !auth.hasLearner && !isOnboarding) {
    return <Navigate to="/app/onboarding" replace />;
  }

  // Students must NEVER access dashboards, charts, or analytics.
  if (isStudent && (loc.pathname.includes("/app/teacher") || loc.pathname.includes("/app/parent") || loc.pathname.includes("/app/dashboard"))) {
    return <Navigate to="/app" replace />;
  }
  // Teachers only: teacher routes
  if (!isTeacher && loc.pathname.includes("/app/teacher")) {
    return <Navigate to="/app" replace />;
  }
  // Parents only: parent routes
  if (!isParent && loc.pathname.includes("/app/parent")) {
    return <Navigate to="/app" replace />;
  }

  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={isTeacher ? <TeacherDashboard /> : isParent ? <ParentDashboard /> : <StudentDashboard />} />
        <Route path="teacher" element={<TeacherDashboard />} />
        <Route path="teacher/:learnerId" element={<TeacherStudentDetail />} />
        <Route path="parent" element={<ParentDashboard />} />
        <Route path="parent/:learnerId" element={<ParentStudentDetail />} />
        <Route path="onboarding" element={<Onboarding />} />
        <Route path="vark" element={<Vark />} />
        <Route path="learn" element={<Learning />} />
      </Route>
    </Routes>
  );
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/app/*" element={<ProtectedApp />} />
        <Route path="/" element={<Navigate to="/register" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
