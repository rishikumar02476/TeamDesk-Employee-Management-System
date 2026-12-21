import { useAuth } from "../context/AuthContext";

import ManagementDashboard from "./ManagementDashboard";

import EmployeeDashboard from "./EmployeeDashboard";

import { Navigate } from "react-router-dom";

function Dashboard() {
  const { user } = useAuth();

  const role = user?.role?.toLowerCase();

  if (role === "employee") {
    return <EmployeeDashboard />;
  }

  if (role === "admin" || role === "hr") {
    return <ManagementDashboard />;
  }

  return <Navigate to="/login" replace />;
}

export default Dashboard;