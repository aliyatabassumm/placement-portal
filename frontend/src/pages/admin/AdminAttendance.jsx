import { useEffect, useState } from "react";
import api from "../../services/api";

const emptyForm = { program: "", topic: "", sessionDate: "", startTime: "", endTime: "", venue: "" };

const AdminAttendance = () => {
  const [sessions, setSessions] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [summary, setSummary] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  const loadAll = () => {
    Promise.all([
      api.get("/admin/attendance/sessions"),
      api.get("/admin/training"),
      api.get("/admin/attendance/summary"),
    ])
      .then(([s, p, sum]) => {
        setSessions(s.data.sessions);
        setPrograms(p.data.programs);
        setSummary(sum.data.summary);
      })
      .catch((err) => setMessage(err.response?.data?.message || "Could not load attendance"));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openSession = (id) => {
    setSelectedId(id);
    api
      .get(`/admin/attendance/sessions/${id}`)
      .then((res) => setRows(res.data.rows))
      .catch((err) => setMessage(err.response?.data?.message || "Could not load session"));
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await api.post("/admin/attendance/sessions", form);
      setForm(emptyForm);
      setMessage("Session created");
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not create session");
    }
  };

  const setStatus = (studentId, status) => {
    setRows(rows.map((r) => (r.studentId === studentId ? { ...r, status } : r)));
  };

  const saveAttendance = async () => {
    setMessage("");
    try {
      await api.post(`/admin/attendance/sessions/${selectedId}/mark`, {
        records: rows.map((r) => ({ studentId: r.studentId, status: r.status })),
      });
      setMessage("Attendance saved");
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save attendance");
    }
  };

  const inputClass = "w-full rounded-lg border border-slate-300 px-3 py-2";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Attendance</h1>

      {message && <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</div>}

      <form onSubmit={handleCreateSession} className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2">
        <h2 className="text-lg font-semibold text-slate-800 md:col-span-2">New session</h2>
        <select name="program" value={form.program} onChange={handleChange} className={inputClass} required>
          <option value="">Select training program *</option>
          {programs.map((p) => (
            <option key={p._id} value={p._id}>{p.title}</option>
          ))}
        </select>
        <input name="topic" placeholder="Session topic *" value={form.topic} onChange={handleChange} className={inputClass} required />
        <input name="sessionDate" type="date" value={form.sessionDate} onChange={handleChange} className={inputClass} required />
        <input name="venue" placeholder="Venue" value={form.venue} onChange={handleChange} className={inputClass} />
        <input name="startTime" placeholder="Start time (e.g. 10:00)" value={form.startTime} onChange={handleChange} className={inputClass} />
        <input name="endTime" placeholder="End time (e.g. 12:00)" value={form.endTime} onChange={handleChange} className={inputClass} />
        <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 md:col-span-2">
          Create session
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Topic</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {sessions.length === 0 && (
              <tr>
                <td colSpan="3" className="px-4 py-6 text-center text-slate-500">No sessions yet</td>
              </tr>
            )}
            {sessions.map((s) => (
              <tr key={s._id} className="border-t border-slate-100">
                <td className="px-4 py-3">{s.topic}</td>
                <td className="px-4 py-3">{new Date(s.sessionDate).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <button onClick={() => openSession(s._id)} className="text-indigo-600 hover:text-indigo-800">
                    Mark attendance
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedId && (
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">Mark attendance for this session</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">USN</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.studentId} className="border-t border-slate-100">
                    <td className="px-4 py-3">{r.usn}</td>
                    <td className="px-4 py-3">{r.name}</td>
                    <td className="px-4 py-3">
                      <select value={r.status} onChange={(e) => setStatus(r.studentId, e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1">
                        <option value="present">Present</option>
                        <option value="late">Late</option>
                        <option value="absent">Absent</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button onClick={saveAttendance} className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700">
            Save attendance
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <h2 className="px-4 pt-4 text-lg font-semibold text-slate-800">Attendance percentage</h2>
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">USN</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Attended</th>
              <th className="px-4 py-3">Percentage</th>
            </tr>
          </thead>
          <tbody>
            {summary.map((s) => (
              <tr key={s.usn} className="border-t border-slate-100">
                <td className="px-4 py-3">{s.usn}</td>
                <td className="px-4 py-3">{s.name}</td>
                <td className="px-4 py-3">{s.attended} / {s.totalSessions}</td>
                <td className="px-4 py-3">{s.percentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminAttendance;