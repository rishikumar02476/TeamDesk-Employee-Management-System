import api from "../config/api";

const BASE_URL = "/attendance";

export async function checkInEmployee(data = {}) {
  const response = await api.post(
    `${BASE_URL}/check-in`,
    data
  );

  return response.data;
}

export async function checkOutEmployee(data = {}) {
  const response = await api.post(
    `${BASE_URL}/check-out`,
    data
  );

  return response.data;
}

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