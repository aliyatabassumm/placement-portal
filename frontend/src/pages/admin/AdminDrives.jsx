import { useEffect, useState } from "react";
import api from "../../services/api";

const emptyForm = { company: "", title: "", applicationDeadline: "", venue: "", packageOffered: "", description: "" };

const AdminDrives = () => {
  const [drives, setDrives] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadAll = () => {
    setLoading(true);
    Promise.all([api.get("/admin/drives"), api.get("/admin/companies")])
      .then(([d, c]) => {
        setDrives(d.data.drives);
        setCompanies(c.data.companies);
      })
      .catch((err) => setMessage(err.response?.data?.message || "Could not load drives"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await api.post("/admin/drives", { ...form, packageOffered: Number(form.packageOffered) || 0 });
      setForm(emptyForm);
      setMessage("Drive created");
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not create drive");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this drive?")) return;
    try {
      await api.delete(`/admin/drives/${id}`);
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not delete drive");
    }
  };

  const inputClass = "w-full rounded-lg border border-slate-300 px-3 py-2";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Placement Drives</h1>

      {message && <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</div>}

      <form onSubmit={handleAdd} className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2">
        <select name="company" value={form.company} onChange={handleChange} className={inputClass} required>
          <option value="">Select company *</option>
          {companies.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <input name="title" placeholder="Drive title *" value={form.title} onChange={handleChange} className={inputClass} required />
        <input name="applicationDeadline" type="date" value={form.applicationDeadline} onChange={handleChange} className={inputClass} required />
        <input name="venue" placeholder="Venue" value={form.venue} onChange={handleChange} className={inputClass} />
        <input name="packageOffered" type="number" placeholder="Package (LPA)" value={form.packageOffered} onChange={handleChange} className={inputClass} />
        <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} className={`${inputClass} md:col-span-2`} rows={3} />
        <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 md:col-span-2">
          Create drive
        </button>
      </form>

      {loading ? (
        <p className="text-slate-500">Loading drives...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {drives.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-6 text-center text-slate-500">No drives yet</td>
                </tr>
              )}
              {drives.map((d) => (
                <tr key={d._id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{d.title}</td>
                  <td className="px-4 py-3">{d.company?.name}</td>
                  <td className="px-4 py-3">{new Date(d.applicationDeadline).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{d.packageOffered} LPA</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(d._id)} className="text-red-600 hover:text-red-800">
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

export default AdminDrives;