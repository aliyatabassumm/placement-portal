import { useEffect, useState } from "react";
import api from "../../services/api";
import ProfileUploads from "../../components/ProfileUploads";

const sections = {
  personal: [
    { name: "phone", label: "Phone" },
    { name: "dateOfBirth", label: "Date of birth", type: "date" },
    { name: "gender", label: "Gender" },
    { name: "address", label: "Address" },
    { name: "city", label: "City" },
    { name: "state", label: "State" },
  ],
  academic: [
    { name: "college", label: "College" },
    { name: "department", label: "Department" },
    { name: "branch", label: "Branch" },
    { name: "currentSemester", label: "Current semester", type: "number" },
    { name: "graduationYear", label: "Graduation year", type: "number" },
  ],
  professional: [
    { name: "linkedinUrl", label: "LinkedIn URL" },
    { name: "githubUrl", label: "GitHub URL" },
    { name: "portfolioUrl", label: "Portfolio URL" },
  ],
};

const StudentProfile = () => {
  const [form, setForm] = useState(null);
  const [completion, setCompletion] = useState(0);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    api
      .get("/student/profile")
      .then((res) => {
        setForm(res.data.profile);
        setCompletion(res.data.profile.profileCompletion);
      })
      .catch(() => setMessage("Could not load your profile."));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    try {
      const payload = {};
      Object.values(sections)
        .flat()
        .forEach((f) => {
          payload[f.name] = f.type === "number" ? Number(form[f.name]) || null : form[f.name];
        });
      const res = await api.put("/student/profile", payload);
      setForm(res.data.profile);
      setCompletion(res.data.profile.profileCompletion);
      setEditing(false);
      setMessage("Profile saved.");
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return <p className="text-slate-500">{message || "Loading profile..."}</p>;
  }

  const renderSection = (title, fields) => (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-800">{title}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((f) => (
          <div key={f.name}>
            <label className="block text-sm font-medium text-slate-700">{f.label}</label>
            {editing ? (
              <input
                name={f.name}
                type={f.type || "text"}
                value={form[f.name] ?? ""}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            ) : (
              <p className="mt-1 text-slate-900">
                {f.type === "date" && form[f.name]
                  ? new Date(form[f.name]).toLocaleDateString()
                  : form[f.name] || "-"}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
          <p className="text-sm text-slate-500">USN: {form.usn} (set by admin)</p>
        </div>
        <div className="flex gap-2">
          {editing ? (
            <>
              <button
                onClick={() => {
                  setEditing(false);
                  setMessage("");
                  api.get("/student/profile").then((res) => setForm(res.data.profile));
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Edit profile
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-medium text-slate-700">Profile completion</span>
          <span className="font-semibold text-indigo-600">{completion}%</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="h-3 rounded-full bg-indigo-600" style={{ width: `${completion}%` }} />
        </div>
      </div>

      <ProfileUploads
        profile={form}
        onUpdated={(p) => {
          setForm(p);
          setCompletion(p.profileCompletion);
        }}
      />

      {message && (
        <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</div>
      )}

      {renderSection("Personal information", sections.personal)}
      {renderSection("Academic information", sections.academic)}
      {renderSection("Professional information", sections.professional)}
    </div>
  );
};

export default StudentProfile;