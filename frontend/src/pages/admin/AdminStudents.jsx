import { useEffect, useState } from "react";
import api from "../../services/api";

const emptyForm = { name: "", email: "", usn: "", password: "", branch: "", cgpa: "", graduationYear: "" };

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadStudents = () => {
    setLoading(true);
    api
      .get("/admin/students", { params: { search, limit: 50 } })
      .then((res) => setStudents(res.data.students))
      .catch((err) => setMessage(err.response?.data?.message || "Could not load students"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStudents();
  }, [search]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const exportCsv = async () => {
    try {
      const res = await api.get("/admin/students/export", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "text/csv" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "students.csv";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setMessage("Could not export students");
    }
  };

  const startEdit = (s) => {
    setEditingId(s._id);
    setForm({
      name: s.userId?.name || "",
      email: s.userId?.email || "",
      usn: s.usn || "",
      password: "",
      branch: s.branch || "",
      cgpa: s.cgpa ?? "",
      graduationYear: s.graduationYear ?? "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      if (editingId) {
        await api.put(`/admin/students/${editingId}`, {
          name: form.name,
          usn: form.usn,
          branch: form.branch,
          cgpa: Number(form.cgpa) || 0,
          graduationYear: Number(form.graduationYear) || null,
        });
        setMessage("Student updated");
      } else {
        await api.post("/admin/students", {
          ...form,
          cgpa: Number(form.cgpa) || 0,
          graduationYear: Number(form.graduationYear) || null,
        });
        setMessage("Student added");
      }
      cancelEdit();
      loadStudents();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save student");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    try {
      await api.delete(`/admin/students/${id}`);
      loadStudents();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not delete student");
    }
  };

  const inputClass = "w-full rounded-lg border border-slate-300 px-3 py-2";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Students</h1>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <input
            type="text"
            placeholder="Search by USN"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 sm:w-64"
          />
          <button onClick={exportCsv} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
            Export CSV
          </button>
        </div>
      </div>

      {message && <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</div>}

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2">
        <h2 className="text-lg font-semibold text-slate-800 md:col-span-2">
          {editingId ? "Edit student" : "Add student"}
        </h2>
        <input name="name" placeholder="Full name *" value={form.name} onChange={handleChange} className={inputClass} required />
        <input name="usn" placeholder="USN *" value={form.usn} onChange={handleChange} className={inputClass} required />
        {!editingId && (
          <>
            <input name="email" type="email" placeholder="Email *" value={form.email} onChange={handleChange} className={inputClass} required />
            <input name="password" type="password" placeholder="Temporary password (min 8) *" value={form.password} onChange={handleChange} className={inputClass} required />
          </>
        )}
        <input name="branch" placeholder="Branch (e.g. CSE)" value={form.branch} onChange={handleChange} className={inputClass} />
        <input name="cgpa" type="number" step="0.01" placeholder="CGPA" value={form.cgpa} onChange={handleChange} className={inputClass} />
        <input name="graduationYear" type="number" placeholder="Graduation year" value={form.graduationYear} onChange={handleChange} className={inputClass} />
        <div className="flex gap-2 md:col-span-2">
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700">
            {editingId ? "Save changes" : "Add student"}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="rounded-lg border border-slate-300 px-4 py-2.5 text-slate-700 hover:bg-slate-100">
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-slate-500">Loading students...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">USN</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Branch</th>
                <th className="px-4 py-3">CGPA</th>
                <th className="px-4 py-3">Completion</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-6 text-center text-slate-500">No students found</td>
                </tr>
              )}
              {students.map((s) => (
                <tr key={s._id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{s.usn}</td>
                  <td className="px-4 py-3">{s.userId?.name}</td>
                  <td className="px-4 py-3">{s.branch || "-"}</td>
                  <td className="px-4 py-3">{s.cgpa}</td>
                  <td className="px-4 py-3">{s.profileCompletion}%</td>
                  <td className="space-x-3 px-4 py-3">
                    <button onClick={() => startEdit(s)} className="text-indigo-600 hover:text-indigo-800">Edit</button>
                    <button onClick={() => handleDelete(s._id)} className="text-red-600 hover:text-red-800">Delete</button>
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

export default AdminStudents;