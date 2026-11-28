import { Routes, Route, Navigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import StudentLoginPage from "./pages/auth/StudentLoginPage";
import AdminLoginPage from "./pages/auth/AdminLoginPage";
import HRLoginPage from "./pages/auth/HRLoginPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import ProtectedRoute from "./routes/ProtectedRoute";
import StudentLayout from "./layouts/StudentLayout";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfile from "./pages/student/StudentProfile";
import StudentDrives from "./pages/student/StudentDrives";
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminStudents from "./pages/admin/AdminStudents";
import AdminCompanies from "./pages/admin/AdminCompanies";
import AdminDrives from "./pages/admin/AdminDrives";
import AdminAnnouncements from "./pages/admin/AdminAnnouncements";
import AdminTraining from "./pages/admin/AdminTraining";
import AdminAttendance from "./pages/admin/AdminAttendance";
import AdminAptitude from "./pages/admin/AdminAptitude";
import AdminReports from "./pages/admin/AdminReports";
import HRLayout from "./layouts/HRLayout";
import HRDashboard from "./pages/hr/HRDashboard";
import HRStudents from "./pages/hr/HRStudents";

const App = () => (
  <Routes>
    <Route path="/" element={<HomePage />} />

    <Route path="/student/login" element={<StudentLoginPage />} />
    <Route path="/admin/login" element={<AdminLoginPage />} />
    <Route path="/hr/login" element={<HRLoginPage />} />

    <Route path="/student/forgot-password" element={<ForgotPasswordPage portal="student" />} />
    <Route path="/admin/forgot-password" element={<ForgotPasswordPage portal="admin" />} />
    <Route path="/hr/forgot-password" element={<ForgotPasswordPage portal="hr" />} />

    <Route path="/student/reset-password/:token" element={<ResetPasswordPage portal="student" />} />
    <Route path="/admin/reset-password/:token" element={<ResetPasswordPage portal="admin" />} />
    <Route path="/hr/reset-password/:token" element={<ResetPasswordPage portal="hr" />} />

    <Route
      path="/student"
      element={
        <ProtectedRoute role="student">
          <StudentLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<StudentDashboard />} />
      <Route path="profile" element={<StudentProfile />} />
      <Route path="drives" element={<StudentDrives />} />
    </Route>

    <Route
      path="/admin"
      element={
        <ProtectedRoute role="admin">
          <AdminLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<Navigate to="students" replace />} />
      <Route path="dashboard" element={<AdminDashboard />} />
      <Route path="students" element={<AdminStudents />} />
      <Route path="companies" element={<AdminCompanies />} />
      <Route path="drives" element={<AdminDrives />} />
      <Route path="announcements" element={<AdminAnnouncements />} />
      <Route path="training" element={<AdminTraining />} />
      <Route path="attendance" element={<AdminAttendance />} />
      <Route path="aptitude" element={<AdminAptitude />} />
      <Route path="reports" element={<AdminReports />} />
    </Route>

    <Route
      path="/hr"
      element={
        <ProtectedRoute role="hr">
          <HRLayout />
        </ProtectedRoute>
      }
    >
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<HRDashboard />} />
      <Route path="students" element={<HRStudents />} />
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;