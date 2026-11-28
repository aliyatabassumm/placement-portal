import { useEffect, useState } from "react";
import api from "../../services/api";

const AdminReports = () => {
  const [companyStats, setCompanyStats] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/reports")
      .then((res) => setCompanyStats(res.data.companyStats))
      .catch((err) => setError(err.response?.data?.message || "Could not load reports"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Loading reports...</p>;
  if (error) return <div className="rounded-lg bg-red-50 px-4 py-3 text-red-700">{error}</div>;

  const maxApps = Math.max(1, ...companyStats.map((c) => c.applications));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Reports</h1>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-semibold text-slate-800">Applications and selections by company</h2>
        {companyStats.length === 0 ? (
          <p className="text-sm text-slate-500">No companies yet</p>
        ) : (
          <div className="space-y-4">
            {companyStats.map((c) => (
              <div key={c.company}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">{c.company}</span>
                  <span className="text-slate-500">
                    {c.applications} applied, {c.selected} selected
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-3 rounded-full bg-indigo-600"
                    style={{ width: `${(c.applications / maxApps) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReports;