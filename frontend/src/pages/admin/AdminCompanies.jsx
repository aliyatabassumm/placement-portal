import { useEffect, useState } from "react";
import api from "../../services/api";

const emptyForm = { name: "", location: "", package: "", minCgpa: "", minTenthPercentage: "", minTwelfthPercentage: "", maxActiveBacklogs: "", allowedBranches: "", allowedGraduationYears: "", requiredSkills: "", description: "" };

const toForm = (c) => ({
  name: c.name || "",
  location: c.location || "",
  package: c.package ?? "",
  minCgpa: c.eligibility?.minCgpa ?? "",
  minTenthPercentage: c.eligibility?.minTenthPercentage ?? "",
  minTwelfthPercentage: c.eligibility?.minTwelfthPercentage ?? "",
  maxActiveBacklogs: c.eligibility?.maxActiveBacklogs ?? "",
  allowedBranches: (c.eligibility?.allowedBranches || []).join(", "),
  allowedGraduationYears: (c.eligibility?.allowedGraduationYears || []).join(", "),
  requiredSkills: (c.eligibility?.requiredSkills || []).join(", "),
  description: c.description || "",
});

const splitList = (text) => String(text || "").split(",").map((s) => s.trim()).filter(Boolean);

const AdminCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadCompanies = () => {
    setLoading(true);
    api
      .get("/admin/companies")
      .then((res) => setCompanies(res.data.companies))
      .catch((err) => setMessage(err.response?.data?.message || "Could not load companies"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const startEdit = (c) => {
    setEditingId(c._id);
    setForm(toForm(c));
    setMessage("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const buildPayload = () => ({
    name: form.name,
    location: form.location,
    package: Number(form.package) || 0,
    eligibility: {
      minCgpa: Number(form.minCgpa) || 0,
      minTenthPercentage: Number(form.minTenthPercentage) || 0,
      minTwelfthPercentage: Number(form.minTwelfthPercentage) || 0,
      maxActiveBacklogs: Number(form.maxActiveBacklogs) || 0,
      allowedBranches: splitList(form.allowedBranches),
      allowedGraduationYears: splitList(form.allowedGraduationYears).map(Number).filter(Boolean),
      requiredSkills: splitList(form.requiredSkills),
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      if (editingId) {
        await api.put(`/admin/companies/${editingId}`, buildPayload());
        setMessage("Company updated");
      } else {
        await api.post("/admin/companies", { ...buildPayload(), description: form.description });
        setMessage("Company added");
      }
      cancelEdit();
      loadCompanies();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save company");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this company?")) return;
    try {
      await api.delete(`/admin/companies/${id}`);
      loadCompanies();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not delete company");
    }
  };

  const inputClass = "w-full rounded-lg border border-slate-300 px-3 py-2";

  const fields = [
    { name: "name", label: "Company name *", required: true },
    { name: "location", label: "Location" },
    { name: "package", label: "Package (LPA)", type: "number" },
    { name: "minCgpa", label: "Minimum CGPA", type: "number", step: "0.1" },
    { name: "minTenthPercentage", label: "Minimum 10th %", type: "number" },
    { name: "minTwelfthPercentage", label: "Minimum 12th %", type: "number" },
    { name: "maxActiveBacklogs", label: "Max active backlogs", type: "number" },
    { name: "allowedBranches", label: "Branches (comma separated, e.g. CSE, ISE)" },
    { name: "allowedGraduationYears", label: "Graduation years (e.g. 2027, 2028)" },
    { name: "requiredSkills", label: "Required skills (e.g. React, Node)" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Companies</h1>

      {message && <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</div>}

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2">
        <h2 className="text-lg font-semibold text-slate-800 md:col-span-2">
          {editingId ? "Edit company and eligibility rules" : "Add company"}
        </h2>
        {fields.map((f) => (
          <div key={f.name} className={f.name === "allowedBranches" || f.name === "requiredSkills" ? "md:col-span-2" : ""}>
            <label className="mb-1 block text-sm text-slate-600">{f.label}</label>
            <input
              name={f.name}
              type={f.type || "text"}
              step={f.step}
              value={form[f.name]}
              onChange={handleChange}
              required={f.required}
              className={inputClass}
            />
          </div>
        ))}
        {!editingId && (
          <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} className={`${inputClass} md:col-span-2`} rows={2} />
        )}
        <div className="flex gap-2 md:col-span-2">
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700">
            {editingId ? "Save changes" : "Add company"}
          </button>
          {editingId && (
            <button type="button" onClick={cancelEdit} className="rounded-lg border border-slate-300 px-4 py-2.5 text-slate-700 hover:bg-slate-100">
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-slate-500">Loading companies...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Min CGPA</th>
                <th className="px-4 py-3">Branches</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {companies.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-6 text-center text-slate-500">No companies yet</td>
                </tr>
              )}
              {companies.map((c) => (
                <tr key={c._id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{c.name}</td>
                  <td className="px-4 py-3">{c.location || "-"}</td>
                  <td className="px-4 py-3">{c.package} LPA</td>
                  <td className="px-4 py-3">{c.eligibility?.minCgpa ?? 0}</td>
                  <td className="px-4 py-3">{(c.eligibility?.allowedBranches || []).join(", ") || "All"}</td>
                  <td className="space-x-3 px-4 py-3">
                    <button onClick={() => startEdit(c)} className="text-indigo-600 hover:text-indigo-800">Edit rules</button>
                    <button onClick={() => handleDelete(c._id)} className="text-red-600 hover:text-red-800">Delete</button>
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

export default AdminCompanies;