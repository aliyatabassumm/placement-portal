import { useEffect, useState } from "react";
import api from "../../services/api";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((res) => setStats(res.data.stats))
      .catch((err) => setError(err.response?.data?.message || "Could not load stats"));
  }, []);

  if (error) return <div className="rounded-lg bg-red-50 px-4 py-3 text-red-700">{error}</div>;
  if (!stats) return <p className="text-slate-500">Loading dashboard...</p>;

  const cards = [
    { label: "Total students", value: stats.totalStudents },
    { label: "Average CGPA", value: stats.averageCgpa },
    { label: "Average profile completion", value: `${stats.averageCompletion}%` },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-semibold text-slate-800">Students by branch</h2>
        {stats.byBranch.length === 0 ? (
          <p className="text-sm text-slate-500">No students yet</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {stats.byBranch.map((b) => (
              <li key={b.branch} className="flex justify-between border-b border-slate-100 pb-2">
                <span>{b.branch}</span>
                <span className="font-semibold">{b.count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;