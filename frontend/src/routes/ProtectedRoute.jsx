import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const loginPaths = {
  student: "/student/login",
  admin: "/admin/login",
  hr: "/hr/login",
};

const ProtectedRoute = ({ role, children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to={loginPaths[role]} replace />;
  }

  if (user.role !== role) {
    return <Navigate to={loginPaths[role]} replace />;
  }

  return children;
};

export default ProtectedRoute;