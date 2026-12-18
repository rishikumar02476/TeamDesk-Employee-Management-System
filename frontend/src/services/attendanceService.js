import api from "../config/api";

const BASE_URL = "/attendance";

// Employee Check-In

export async function checkInEmployee(data = {}) {
  const response = await api.post(
    `${BASE_URL}/check-in`,
    data
  );

  return response.data;
}

// Employee Check-Out

export async function checkOutEmployee(data = {}) {
  const response = await api.post(
    `${BASE_URL}/check-out`,
    data
  );

  return response.data;
}

// Today's Attendance

export async function getTodayAttendance(
  params = {},
  signal
) {
  const response = await api.get(
    `${BASE_URL}/today`,
    { params, signal }
  );

  return response.data;
}

// All Attendance Records

export async function getAttendance(
  params = {},
  signal
) {
  const response = await api.get(BASE_URL, {
    params,
    signal,
  });

  return response.data;
}

// Attendance Statistics

export async function getAttendanceStats(
  params = {},
  signal
) {
  const response = await api.get(
    `${BASE_URL}/stats`,
    { params, signal }
  );

  return response.data;
}

// Late Employees

export async function getLateEmployees(
  params = {},
  signal
) {
  const response = await api.get(
    `${BASE_URL}/late`,
    { params, signal }
  );

  return response.data;
}

// Absent Employees

export async function getAbsentEmployees(
  params = {},
  signal
) {
  const response = await api.get(
    `${BASE_URL}/absent`,
    { params, signal }
  );

  return response.data;
}

// Employee Attendance History

export async function getAttendanceHistory(
  employeeId,
  params = {},
  signal
) {
  const response = await api.get(
    `${BASE_URL}/history/${encodeURIComponent(employeeId)}`,
    { params, signal }
  );

  return response.data;
}

// Monthly Attendance

export async function getMonthlyAttendance(
  employeeId,
  params = {},
  signal
) {
  const response = await api.get(
    `${BASE_URL}/monthly/${encodeURIComponent(employeeId)}`,
    { params, signal }
  );

  return response.data;
}

// Error Handling

export function getAttendanceError(error) {
  const response = error.response?.data;

  if (
    Array.isArray(response?.errors) &&
    response.errors.length
  ) {
    return response.errors
      .map((item) =>
        typeof item === "string"
          ? item
          : item.message || "Invalid attendance data"
      )
      .join(" ");
  }

  if (error.code === "ERR_NETWORK") {
    return "Unable to connect to the backend server.";
  }

  if (error.code === "ECONNABORTED") {
    return "Request timed out. Please try again.";
  }

  return (
    response?.message ||
    error.message ||
    "Attendance operation failed."
  );
}