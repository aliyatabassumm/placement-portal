import { useEffect, useState } from "react";
import api from "../../services/api";

const StudentDrives = () => {
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadDrives = () => {
    setLoading(true);
    api
      .get("/student/drives")
      .then((res) => setDrives(res.data.drives))
      .catch((err) => setMessage(err.response?.data?.message || "Could not load drives"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDrives();
  }, []);

  const handleApply = async (id) => {
    setMessage("");
    try {
      const res = await api.post(`/student/drives/${id}/apply`);
      setMessage(res.data.message);
      loadDrives();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not apply");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Placement Drives</h1>

      {message && (
        <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading drives...</p>
      ) : drives.length === 0 ? (
        <p className="rounded-2xl bg-white p-6 text-center text-slate-500 shadow-sm">No open drives yet</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {drives.map((d) => (
            <div key={d._id} className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{d.title}</h2>
                  <p className="text-sm text-slate-600">{d.company?.name}</p>
                </div>
                {d.eligible ? (
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">Eligible</span>
                ) : (
                  <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">Not eligible</span>
                )}
              </div>
              <p className="mt-2 text-sm text-slate-500">
                Deadline: {new Date(d.applicationDeadline).toLocaleDateString()}
              </p>
              <p className="text-sm text-slate-500">Package: {d.packageOffered} LPA</p>

              {!d.eligible && d.eligibilityReasons?.length > 0 && (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-red-700">
                  {d.eligibilityReasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              )}

              <div className="mt-4">
                {d.applicationStatus ? (
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
                    Status: {d.applicationStatus}
                  </span>
                ) : d.eligible ? (
                  <button
                    onClick={() => handleApply(d._id)}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Apply
                  </button>
                ) : (
                  <button disabled className="cursor-not-allowed rounded-lg bg-slate-300 px-4 py-2 text-sm font-semibold text-white">
                    Not eligible
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentDrives;