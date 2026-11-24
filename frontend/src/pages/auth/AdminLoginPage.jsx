import LoginPage from "./LoginPage";

const AdminLoginPage = () => (
  <LoginPage
    portal="admin"
    title="Admin Login"
    subtitle="Placement coordinator access"
    dashboardPath="/admin/dashboard"
  />
);

export default AdminLoginPage;