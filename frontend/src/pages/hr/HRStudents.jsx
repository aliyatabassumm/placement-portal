import { useEffect, useState } from "react";
import api from "../../services/api";

const HRStudents = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("");
  const [minCgpa, setMinCgpa] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .get("/hr/students", { params: { search, branch, minCgpa, limit: 50 } })
      .then((res) => setStudents(res.data.students))
      .catch((err) => setError(err.response?.data?.message || "Could not load students"))
      .finally(() => setLoading(false));
  }, [search, branch, minCgpa]);

  const inputClass = "w-full rounded-lg border border-slate-300 px-3 py-2";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Student Database</h1>

      <div className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-3">
        <input
          placeholder="Search by USN"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={inputClass}
        />
        <input
          placeholder="Branch (e.g. CSE)"
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          className={inputClass}
        />
        <input
          type="number"
          step="0.1"
          placeholder="Minimum CGPA"
          value={minCgpa}
          onChange={(e) => setMinCgpa(e.target.value)}
          className={inputClass}
        />
      </div>

      {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-red-700">{error}</div>}
      {loading && <p className="text-slate-500">Loading students...</p>}

      {!loading && !error && (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">USN</th>
                <th className="px-4 py-3">Branch</th>
                <th className="px-4 py-3">CGPA</th>
                <th className="px-4 py-3">Graduation</th>
                <th className="px-4 py-3">Completion</th>
                <th className="px-4 py-3">Resume</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-4 py-6 text-center text-slate-500">No students found</td>
                </tr>
              )}
              {students.map((s) => (
                <tr key={s._id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{s.userId?.name}</td>
                  <td className="px-4 py-3">{s.usn}</td>
                  <td className="px-4 py-3">{s.branch || "-"}</td>
                  <td className="px-4 py-3">{s.cgpa}</td>
                  <td className="px-4 py-3">{s.graduationYear || "-"}</td>
                  <td className="px-4 py-3">{s.profileCompletion}%</td>
                  <td className="px-4 py-3">
                    {s.resumePath ? (
                      <a href={s.resumePath} target="_blank" rel="noreferrer" className="text-indigo-600 underline">
                        Download
                      </a>
                    ) : (
                      <span className="text-slate-400">None</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default HRStudents;