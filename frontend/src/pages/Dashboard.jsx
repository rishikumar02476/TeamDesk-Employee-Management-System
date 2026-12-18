import { useAuth } from "../context/AuthContext";

import ManagementDashboard from "./ManagementDashboard";

import EmployeeDashboard from "./EmployeeDashboard";

import { Navigate } from "react-router-dom";

function Dashboard() {
  const { user } = useAuth();

  const role = user?.role?.toLowerCase();

  // Employee Dashboard

  if (role === "employee") {
    return <EmployeeDashboard />;
  }

  // Admin and HR Dashboard

  if (role === "admin" || role === "hr") {
    return <ManagementDashboard />;
  }

  // Invalid session

  return <Navigate to="/login" replace />;
}

export default Dashboard;