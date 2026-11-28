import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";

const ForgotPasswordPage = ({ portal = "student" }) => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setResetLink("");
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", { email, portal });
      setMessage(res.data.message);
      if (res.data.resetPath) setResetLink(res.data.resetPath);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-slate-900">Forgot password</h1>
        <p className="mt-2 text-sm text-slate-500">Enter your registered email to create a reset link.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5"
              placeholder="you@example.com"
            />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Creating link..." : "Create reset link"}
          </button>
        </form>

        {message && <div className="mt-6 rounded-lg bg-indigo-50 px-4 py-3 text-sm text-indigo-800">{message}</div>}

        {resetLink && (
          <div className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm">
            <p className="text-slate-600">Open this link to set a new password:</p>
            <Link to={resetLink} className="mt-2 block break-all font-medium text-indigo-600 underline">
              {window.location.origin}{resetLink}
            </Link>
          </div>
        )}

        <Link to={`/${portal}/login`} className="mt-6 block text-center text-sm font-medium text-indigo-600 hover:text-indigo-800">
          Back to login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;