import { Link } from "react-router-dom";
import { GraduationCap, ShieldCheck, Briefcase } from "lucide-react";

const portals = [
  { to: "/student/login", title: "Student Portal", text: "Profile, placement drives, and eligibility", icon: GraduationCap },
  { to: "/admin/login", title: "Admin Portal", text: "Students, companies, drives, attendance, and reports", icon: ShieldCheck },
  { to: "/hr/login", title: "Recruiter Portal", text: "Applicants, interviews, offers, and student database", icon: Briefcase },
];

const HomePage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 py-10">
    <div className="mb-10 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Placement Training and Tracking System</h1>
      <p className="mt-2 text-slate-500">Choose a portal to continue</p>
    </div>

    <div className="grid w-full max-w-4xl gap-6 md:grid-cols-3">
      {portals.map((p) => (
        <Link
          key={p.to}
          to={p.to}
          className="flex flex-col items-center rounded-2xl bg-white p-8 text-center shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
        >
          <p.icon size={40} className="text-indigo-600" />
          <h2 className="mt-4 text-xl font-semibold text-slate-900">{p.title}</h2>
          <p className="mt-2 text-sm text-slate-500">{p.text}</p>
          <span className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Open</span>
        </Link>
      ))}
    </div>
  </div>
);

export default HomePage;