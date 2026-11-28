import { Outlet, useNavigate, NavLink } from "react-router-dom";
import { LogOut, Users, LayoutDashboard } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const linkClass = ({ isActive }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
  }`;

const HRLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/hr/login", { replace: true });
  };

  return (
    <div className="min-h-screen w-full bg-slate-100">
      <header className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
        <h2 className="text-base font-semibold text-slate-800 md:text-lg">Recruiter Portal</h2>
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-slate-800">{user?.name}</p>
            <p className="text-xs capitalize text-slate-500">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <nav className="flex flex-wrap gap-2 border-b border-slate-200 bg-white px-4 py-2">
        <NavLink to="/hr/dashboard" className={linkClass}>
          <LayoutDashboard size={16} /> Dashboard
        </NavLink>
        <NavLink to="/hr/students" className={linkClass}>
          <Users size={16} /> Students
        </NavLink>
      </nav>

      <main className="w-full min-w-0 overflow-x-hidden p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default HRLayout;