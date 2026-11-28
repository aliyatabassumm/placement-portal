import { useEffect, useState } from "react";
import api from "../../services/api";

const emptyForm = { title: "", message: "" };

const AdminAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadAnnouncements = () => {
    setLoading(true);
    api
      .get("/admin/announcements")
      .then((res) => setAnnouncements(res.data.announcements))
      .catch((err) => setMessage(err.response?.data?.message || "Could not load announcements"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      await api.post("/admin/announcements", { ...form, audience: "all" });
      setForm(emptyForm);
      setMessage("Announcement posted");
      loadAnnouncements();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not post announcement");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;
    try {
      await api.delete(`/admin/announcements/${id}`);
      loadAnnouncements();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not delete announcement");
    }
  };

  const inputClass = "w-full rounded-lg border border-slate-300 px-3 py-2";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Announcements</h1>

      {message && <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</div>}

      <form onSubmit={handleAdd} className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm">
        <input name="title" placeholder="Title *" value={form.title} onChange={handleChange} className={inputClass} required />
        <textarea name="message" placeholder="Message *" value={form.message} onChange={handleChange} className={inputClass} rows={3} required />
        <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700">
          Post to all students
        </button>
      </form>

      {loading ? (
        <p className="text-slate-500">Loading announcements...</p>
      ) : (
        <div className="space-y-3">
          {announcements.length === 0 && (
            <p className="rounded-2xl bg-white p-6 text-center text-slate-500 shadow-sm">No announcements yet</p>
          )}
          {announcements.map((a) => (
            <div key={a._id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-slate-900">{a.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{a.message}</p>
                  <p className="mt-2 text-xs text-slate-400">{new Date(a.createdAt).toLocaleString()}</p>
                </div>
                <button onClick={() => handleDelete(a._id)} className="text-sm text-red-600 hover:text-red-800">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminAnnouncements;