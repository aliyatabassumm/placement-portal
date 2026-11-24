import { Routes, Route, Navigate } from "react-router-dom";
import StudentLoginPage from "./pages/auth/StudentLoginPage";
import AdminLoginPage from "./pages/auth/AdminLoginPage";
import HRLoginPage from "./pages/auth/HRLoginPage";
import ProtectedRoute from "./routes/ProtectedRoute";

// Placeholder dashboards. These are replaced in Phases 5 to 7.
const Placeholder = ({ name }) => (
  <div className="flex min-h-screen items-center justify-center text-xl font-semibold text-slate-700">
    {name} (coming soon)
  </div>
);

const App = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/student/login" replace />} />

    <Route path="/student/login" element={<StudentLoginPage />} />
    <Route path="/admin/login" element={<AdminLoginPage />} />
    <Route path="/hr/login" element={<HRLoginPage />} />

    <Route
      path="/student/dashboard"
      element={
        <ProtectedRoute role="student">
          <Placeholder name="Student dashboard" />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/dashboard"
      element={
        <ProtectedRoute role="admin">
          <Placeholder name="Admin dashboard" />
        </ProtectedRoute>
      }
    />
    <Route
      path="/hr/dashboard"
      element={
        <ProtectedRoute role="hr">
          <Placeholder name="HR dashboard" />
        </ProtectedRoute>
      }
    />

    <Route path="*" element={<Navigate to="/student/login" replace />} />
  </Routes>
);

export default App;