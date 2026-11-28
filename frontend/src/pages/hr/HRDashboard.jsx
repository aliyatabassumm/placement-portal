import { useEffect, useState } from "react";
import api from "../../services/api";

const emptyInterview = { roundType: "Technical Interview", scheduledAt: "", venue: "" };
const emptyOffer = { ctc: "", joiningDate: "", offerLetterDate: "", notes: "" };

const HRDashboard = () => {
  const [company, setCompany] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState("");
  const [interviewForm, setInterviewForm] = useState(emptyInterview);
  const [offerForm, setOfferForm] = useState(emptyOffer);
  const [rounds, setRounds] = useState([]);

  const loadAll = () => {
    Promise.all([api.get("/hr/company"), api.get("/hr/applicants")])
      .then(([c, a]) => {
        setCompany(c.data.company);
        setApplicants(a.data.applications);
        setStatuses(a.data.statuses);
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load dashboard"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const changeStatus = async (id, status) => {
    setMessage("");
    try {
      await api.put(`/hr/applicants/${id}/status`, { status });
      setMessage("Status updated");
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not update status");
    }
  };

  const openPanel = (app) => {
    setOpenId(app._id);
    setMessage("");
    setInterviewForm(emptyInterview);
    setOfferForm({
      ctc: app.offer?.ctc ?? "",
      joiningDate: app.offer?.joiningDate ? app.offer.joiningDate.slice(0, 10) : "",
      offerLetterDate: app.offer?.offerLetterDate ? app.offer.offerLetterDate.slice(0, 10) : "",
      notes: app.offer?.notes || "",
    });
    api
      .get(`/hr/applicants/${app._id}/interviews`)
      .then((res) => setRounds(res.data.rounds))
      .catch(() => setRounds([]));
  };

  const scheduleInterview = async () => {
    setMessage("");
    try {
      await api.post(`/hr/applicants/${openId}/interviews`, interviewForm);
      setMessage("Interview scheduled");
      openPanel(applicants.find((a) => a._id === openId));
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not schedule interview");
    }
  };

  const setResult = async (roundId, result) => {
    setMessage("");
    try {
      await api.put(`/hr/interviews/${roundId}/result`, { result });
      setMessage("Interview result saved");
      openPanel(applicants.find((a) => a._id === openId));
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save result");
    }
  };

  const saveOffer = async () => {
    setMessage("");
    try {
      await api.put(`/hr/applicants/${openId}/offer`, offerForm);
      setMessage("Offer details saved");
      loadAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not save offer");
    }
  };

  if (loading) return <p className="text-slate-500">Loading dashboard...</p>;
  if (error) return <div className="rounded-lg bg-red-50 px-4 py-3 text-red-700">{error}</div>;

  const openApp = applicants.find((a) => a._id === openId);
  const count = (status) => applicants.filter((a) => a.status === status).length;
  const stats = [
    { label: "Total applications", value: applicants.length },
    { label: "Shortlisted", value: count("Shortlisted") },
    { label: "Interviews", value: count("Technical Interview") + count("HR Interview") },
    { label: "Selected", value: count("Selected") },
  ];

  const inputClass = "w-full rounded-lg border border-slate-300 px-3 py-2";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{company?.name}</h1>
        <p className="text-sm text-slate-500">{company?.location || "Recruiter dashboard"}</p>
      </div>

      {message && <div className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</div>}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">USN</th>
              <th className="px-4 py-3">Branch</th>
              <th className="px-4 py-3">CGPA</th>
              <th className="px-4 py-3">Drive</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {applicants.length === 0 && (
              <tr>
                <td colSpan="7" className="px-4 py-6 text-center text-slate-500">No applicants yet</td>
              </tr>
            )}
            {applicants.map((a) => (
              <tr key={a._id} className="border-t border-slate-100">
                <td className="px-4 py-3">{a.student?.userId?.name}</td>
                <td className="px-4 py-3">{a.student?.usn}</td>
                <td className="px-4 py-3">{a.student?.branch || "-"}</td>
                <td className="px-4 py-3">{a.student?.cgpa}</td>
                <td className="px-4 py-3">{a.drive?.title || "-"}</td>
                <td className="px-4 py-3">
                  <select
                    value={a.status}
                    onChange={(e) => changeStatus(a._id, e.target.value)}
                    className="rounded-lg border border-slate-300 px-2 py-1"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => openPanel(a)} className="text-indigo-600 hover:text-indigo-800">
                    Interviews & offer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {openApp && (
        <div className="space-y-6 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">
            {openApp.student?.userId?.name} ({openApp.student?.usn})
          </h2>

          <div className="space-y-3">
            <h3 className="font-semibold text-slate-700">Interview rounds</h3>
            {rounds.length === 0 && <p className="text-sm text-slate-500">No rounds scheduled</p>}
            {rounds.map((r) => (
              <div key={r._id} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 text-sm">
                <span>Round {r.roundNumber}: {r.roundType} {r.scheduledAt ? `on ${new Date(r.scheduledAt).toLocaleString()}` : ""}</span>
                <select value={r.result} onChange={(e) => setResult(r._id, e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1">
                  <option value="pending">Pending</option>
                  <option value="passed">Passed</option>
                  <option value="failed">Failed</option>
                  <option value="absent">Absent</option>
                </select>
              </div>
            ))}

            <div className="grid gap-4 md:grid-cols-2">
              <select name="roundType" value={interviewForm.roundType} onChange={(e) => setInterviewForm({ ...interviewForm, roundType: e.target.value })} className={inputClass}>
                <option value="Aptitude Test">Aptitude Test</option>
                <option value="Technical Interview">Technical Interview</option>
                <option value="HR Interview">HR Interview</option>
              </select>
              <input type="datetime-local" value={interviewForm.scheduledAt} onChange={(e) => setInterviewForm({ ...interviewForm, scheduledAt: e.target.value })} className={inputClass} />
              <input placeholder="Venue" value={interviewForm.venue} onChange={(e) => setInterviewForm({ ...interviewForm, venue: e.target.value })} className={inputClass} />
              <button onClick={scheduleInterview} className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700">
                Schedule interview
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-slate-700">Offer details</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <input type="number" step="0.1" placeholder="CTC (LPA)" value={offerForm.ctc} onChange={(e) => setOfferForm({ ...offerForm, ctc: e.target.value })} className={inputClass} />
              <input type="date" title="Offer letter date" value={offerForm.offerLetterDate} onChange={(e) => setOfferForm({ ...offerForm, offerLetterDate: e.target.value })} className={inputClass} />
              <input type="date" title="Joining date" value={offerForm.joiningDate} onChange={(e) => setOfferForm({ ...offerForm, joiningDate: e.target.value })} className={inputClass} />
              <input placeholder="Notes" value={offerForm.notes} onChange={(e) => setOfferForm({ ...offerForm, notes: e.target.value })} className={inputClass} />
              <button onClick={saveOffer} className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 md:col-span-2">
                Save offer details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HRDashboard;