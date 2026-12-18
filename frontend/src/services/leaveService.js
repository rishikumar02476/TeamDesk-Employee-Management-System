import api from "../config/api";

const BASE_URL = "/leaves";

// Apply Leave

export async function applyLeave(data) {
  const response = await api.post(
    BASE_URL,
    data
  );

  return response.data;
}

// Get Leave Requests

export async function getLeaves(
  params = {},
  signal
) {
  const response = await api.get(BASE_URL, {
    params,
    signal,
  });

  return response.data;
}

// Get Leave Balance

export async function getLeaveBalance(
  params = {},
  signal
) {
  const response = await api.get(
    `${BASE_URL}/balance`,
    {
      params,
      signal,
    }
  );

  return response.data;
}

// Get Leave Statistics

export async function getLeaveStats(
  params = {},
  signal
) {
  const response = await api.get(
    `${BASE_URL}/stats`,
    {
      params,
      signal,
    }
  );

  return response.data;
}

// Approve or Reject Leave

export async function reviewLeave(
  id,
  status,
  remarks = ""
) {
  const response = await api.patch(
    `${BASE_URL}/${encodeURIComponent(id)}/review`,
    {
      status,
      remarks,
    }
  );

  return response.data;
}

// Cancel Leave

export async function cancelLeave(id) {
  const response = await api.patch(
    `${BASE_URL}/${encodeURIComponent(id)}/cancel`
  );

  return response.data;
}

// Error Message

export function getLeaveError(error) {
  const data = error.response?.data;

  if (
    Array.isArray(data?.errors) &&
    data.errors.length
  ) {
    return data.errors.join(" ");
  }

  if (error.code === "ERR_NETWORK") {
    return "Unable to connect to the server.";
  }

  return (
    data?.message ||
    error.message ||
    "Leave operation failed."
  );
}