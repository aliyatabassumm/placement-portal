import { useEffect, useState } from "react";
import api from "../../services/api";

const emptyForm = { title: "", description: "", trainerName: "", trainerEmail: "", startDate: "", endDate: "" };

const AdminTraining = () => {
  const [programs, setPrograms] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadPrograms = () => {
    setLoading(true);
    api
      .get("/admin/training")
      .then((res) => setPrograms(res.data.programs))
      .catch((err) => setMessage(err.response?.data?.message || "Could not load programs"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPrograms();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await api.post("/admin/training", form);
      setForm(emptyForm);
      setMessage("Training program created");
      loadPrograms();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not create program");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this training program?")) return;
    try {
      await api.delete(`/admin/training/${id}`);
      loadPrograms();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not delete program");
    }
  };

  const inputClass = "w-full rounded-lg border border-slate-300 px-3 py-2";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Training Programs</h1>

      {message && <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</div>}

      <form onSubmit={handleAdd} className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2">
        <input name="title" placeholder="Program title *" value={form.title} onChange={handleChange} className={`${inputClass} md:col-span-2`} required />
        <input name="trainerName" placeholder="Trainer name" value={form.trainerName} onChange={handleChange} className={inputClass} />
        <input name="trainerEmail" type="email" placeholder="Trainer email" value={form.trainerEmail} onChange={handleChange} className={inputClass} />
        <input name="startDate" type="date" value={form.startDate} onChange={handleChange} className={inputClass} />
        <input name="endDate" type="date" value={form.endDate} onChange={handleChange} className={inputClass} />
        <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} className={`${inputClass} md:col-span-2`} rows={3} />
        <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 md:col-span-2">
          Create program
        </button>
      </form>

      {loading ? (
        <p className="text-slate-500">Loading programs...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Program</th>
                <th className="px-4 py-3">Trainer</th>
                <th className="px-4 py-3">Start</th>
                <th className="px-4 py-3">End</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {programs.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-slate-500">No programs yet</td>
                </tr>
              )}
              {programs.map((p) => (
                <tr key={p._id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{p.title}</td>
                  <td className="px-4 py-3">{p.trainer?.name || "-"}</td>
                  <td className="px-4 py-3">{p.startDate ? new Date(p.startDate).toLocaleDateString() : "-"}</td>
                  <td className="px-4 py-3">{p.endDate ? new Date(p.endDate).toLocaleDateString() : "-"}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(p._id)} className="text-red-600 hover:text-red-800">
                      Delete
                    </button>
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

export default AdminTraining;