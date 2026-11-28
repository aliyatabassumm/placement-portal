import { useState } from "react";
import api from "../services/api";

const ProfileUploads = ({ profile, onUpdated }) => {
  const [uploading, setUploading] = useState("");
  const [message, setMessage] = useState("");

  const upload = async (type, file) => {
    if (!file) return;
    setUploading(type);
    setMessage("");

    const formData = new FormData();
    formData.append(type, file);

    try {
      const res = await api.post(`/student/profile/${type}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onUpdated(res.data.profile);
      setMessage(res.data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading("");
    }
  };

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-slate-800">Documents</h2>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">Profile photo</p>
          {profile.profilePhoto ? (
            <img
              src={profile.profilePhoto}
              alt="Profile"
              className="mb-3 h-28 w-28 rounded-full object-cover"
            />
          ) : (
            <p className="mb-3 text-sm text-slate-500">No photo uploaded</p>
          )}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={uploading !== ""}
            onChange={(e) => upload("photo", e.target.files[0])}
            className="block w-full text-sm text-slate-600"
          />
          <p className="mt-1 text-xs text-slate-500">JPG, PNG or WEBP, up to 2 MB</p>
          {uploading === "photo" && <p className="mt-1 text-xs text-indigo-600">Uploading...</p>}
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">Resume (PDF)</p>
          {profile.resumePath ? (
            <a
              href={profile.resumePath}
              target="_blank"
              rel="noreferrer"
              className="mb-3 block text-sm font-medium text-indigo-600 underline"
            >
              View current resume
            </a>
          ) : (
            <p className="mb-3 text-sm text-slate-500">No resume uploaded</p>
          )}
          <input
            type="file"
            accept="application/pdf"
            disabled={uploading !== ""}
            onChange={(e) => upload("resume", e.target.files[0])}
            className="block w-full text-sm text-slate-600"
          />
          <p className="mt-1 text-xs text-slate-500">PDF only, up to 5 MB</p>
          {uploading === "resume" && <p className="mt-1 text-xs text-indigo-600">Uploading...</p>}
        </div>
      </div>

      {message && <p className="mt-4 text-sm text-slate-700">{message}</p>}
    </div>
  );
};

export default ProfileUploads;