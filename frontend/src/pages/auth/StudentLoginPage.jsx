import LoginPage from "./LoginPage";

const StudentLoginPage = () => (
  <LoginPage
    portal="student"
    title="Student Login"
    subtitle="Access your placement profile and opportunities"
    dashboardPath="/student/dashboard"
  />
);

export default StudentLoginPage;