import { useEffect, useState } from "react";
import api from "../../services/api";

const emptyForm = { title: "", testDate: "", totalMarks: "", description: "" };

const AdminAptitude = () => {
  const [tests, setTests] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [selectedId, setSelectedId] = useState("");
  const [rows, setRows] = useState([]);
  const [message, setMessage] = useState("");

  const loadTests = () => {
    api
      .get("/admin/aptitude/tests")
      .then((res) => setTests(res.data.tests))
      .catch((err) => setMessage(err.response?.data?.message || "Could not load tests"));
  };

  useEffect(() => {
    loadTests();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await api.post("/admin/aptitude/tests", form);
      setForm(emptyForm);
      setMessage("Test created");
      loadTests();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not create test");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this test and all its scores?")) return;
    try {
      await api.delete(`/admin/aptitude/tests/${id}`);
      if (selectedId === id) setSelectedId("");
      loadTests();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not delete test");
    }
  };

  const openTest = (id) => {
    setSelectedId(id);
    api
      .get(`/admin/aptitude/tests/${id}/results`)
      .then((res) => setRows(res.data.rows))
      .catch((err) => setMessage(err.response?.data?.message || "Could not load results"));
  };

  const setMarks = (studentId, value) => {
    setRows(rows.map((r) => (r.studentId === studentId ? { ...r, marksObtained: value } : r)));
  };

  const saveScores = async () => {
    setMessage("");
    try {
      await api.post(`/admin/aptitude/tests/${selectedId}/results`, {
        records: rows.map((r) => ({ studentId: r.studentId, marksObtained: r.marksObtained })),
      });
      setMessage("Scores saved");
      openTest(selectedId);
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save scores");
    }
  };

  const inputClass = "w-full rounded-lg border border-slate-300 px-3 py-2";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Aptitude Tests</h1>

      {message && <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</div>}

      <form onSubmit={handleCreate} className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2">
        <h2 className="text-lg font-semibold text-slate-800 md:col-span-2">New test</h2>
        <input name="title" placeholder="Test title *" value={form.title} onChange={handleChange} className={inputClass} required />
        <input name="testDate" type="date" value={form.testDate} onChange={handleChange} className={inputClass} required />
        <input name="totalMarks" type="number" placeholder="Total marks *" value={form.totalMarks} onChange={handleChange} className={inputClass} required />
        <input name="description" placeholder="Description" value={form.description} onChange={handleChange} className={inputClass} />
        <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 md:col-span-2">
          Create test
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Total marks</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {tests.length === 0 && (
              <tr>
                <td colSpan="4" className="px-4 py-6 text-center text-slate-500">No tests yet</td>
              </tr>
            )}
            {tests.map((t) => (
              <tr key={t._id} className="border-t border-slate-100">
                <td className="px-4 py-3">{t.title}</td>
                <td className="px-4 py-3">{new Date(t.testDate).toLocaleDateString()}</td>
                <td className="px-4 py-3">{t.totalMarks}</td>
                <td className="space-x-3 px-4 py-3">
                  <button onClick={() => openTest(t._id)} className="text-indigo-600 hover:text-indigo-800">Enter scores</button>
                  <button onClick={() => handleDelete(t._id)} className="text-red-600 hover:text-red-800">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedId && (
        <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">Scores</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">USN</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Marks</th>
                  <th className="px-4 py-3">Percentage</th>
                  <th className="px-4 py-3">Rank</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.studentId} className="border-t border-slate-100">
                    <td className="px-4 py-3">{r.usn}</td>
                    <td className="px-4 py-3">{r.name}</td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        value={r.marksObtained ?? ""}
                        onChange={(e) => setMarks(r.studentId, e.target.value)}
                        className="w-24 rounded-lg border border-slate-300 px-2 py-1"
                      />
                    </td>
                    <td className="px-4 py-3">{r.percentage !== null ? `${r.percentage}%` : "-"}</td>
                    <td className="px-4 py-3">{r.rank ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button onClick={saveScores} className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700">
            Save scores
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminAptitude;