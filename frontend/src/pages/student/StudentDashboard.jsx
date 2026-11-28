import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/student/profile"), api.get("/student/summary")])
      .then(([p, s]) => {
        setProfile(p.data.profile);
        setSummary(s.data.summary);
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load your dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-slate-500">Loading your dashboard...</p>;
  if (error) return <div className="rounded-lg bg-red-50 px-4 py-3 text-red-700">{error}</div>;

  const completion = profile?.profileCompletion ?? 0;

  const stats = [
    { label: "CGPA", value: profile?.cgpa ?? "-" },
    { label: "Branch", value: profile?.branch || "-" },
    { label: "Graduation year", value: profile?.graduationYear || "-" },
    { label: "Active backlogs", value: profile?.activeBacklogs ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
        <p className="text-sm text-slate-500">USN: {profile?.usn}</p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">Profile completion</span>
          <span className="font-semibold text-indigo-600">{completion}%</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="h-3 rounded-full bg-indigo-600 transition-all" style={{ width: `${completion}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((item) => (
          <div key={item.label} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800">Attendance</h2>
          <p className="mt-2 text-3xl font-bold text-slate-900">{summary.attendance.percentage}%</p>
          <p className="text-sm text-slate-500">
            Attended {summary.attendance.attended} of {summary.attendance.totalSessions} sessions
          </p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800">Aptitude scores</h2>
          {summary.aptitude.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No test scores yet</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm">
              {summary.aptitude.map((a, i) => (
                <li key={i} className="flex justify-between border-b border-slate-100 pb-2">
                  <span>{a.title}</span>
                  <span className="font-semibold">{a.marksObtained}/{a.totalMarks} ({a.percentage}%)</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800">Upcoming placement drives</h2>
          {summary.drives.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No upcoming drives</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm">
              {summary.drives.map((d) => (
                <li key={d._id} className="flex justify-between border-b border-slate-100 pb-2">
                  <span>{d.title} ({d.company})</span>
                  <span>{new Date(d.applicationDeadline).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/student/drives" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800">
            View and apply
          </Link>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-800">Announcements</h2>
          {summary.announcements.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No announcements</p>
          ) : (
            <ul className="mt-2 space-y-3 text-sm">
              {summary.announcements.map((a) => (
                <li key={a._id}>
                  <p className="font-medium text-slate-800">{a.title}</p>
                  <p className="text-slate-600">{a.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;