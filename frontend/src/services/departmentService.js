import api from "../config/api";

const BASE_URL = "/departments";

// Get Departments

export async function getDepartments(
  params = {},
  signal
) {
  const response = await api.get(BASE_URL, {
    params,
    signal,
  });

  return response.data;
}

// Get Single Department

export async function getDepartmentById(id) {
  const response = await api.get(
    `${BASE_URL}/${encodeURIComponent(id)}`
  );

  return response.data;
}

// Create Department

export async function createDepartment(data) {
  const response = await api.post(
    BASE_URL,
    data
  );

  return response.data;
}

// Update Department

export async function updateDepartment(id, data) {
  const response = await api.patch(
    `${BASE_URL}/${encodeURIComponent(id)}`,
    data
  );

  return response.data;
}

// Delete Department

export async function deleteDepartment(id) {
  const response = await api.delete(
    `${BASE_URL}/${encodeURIComponent(id)}`
  );

  return response.data;
}

// Deleted Departments

export async function getDeletedDepartments(
  params = {},
  signal
) {
  const response = await api.get(
    `${BASE_URL}/deleted`,
    {
      params,
      signal,
    }
  );

  return response.data;
}

// Restore Department

export async function restoreDepartment(id) {
  const response = await api.patch(
    `${BASE_URL}/${encodeURIComponent(id)}/restore`
  );

  return response.data;
}

// Department Statistics

export async function getDepartmentStats(signal) {
  const response = await api.get(
    `${BASE_URL}/stats`,
    { signal }
  );

  return response.data;
}

// Load All Department Pages

export async function loadDepartments(
  deleted = false,
  signal
) {
  const request = deleted
    ? getDeletedDepartments
    : getDepartments;

  const records = new Map();

  let page = 1;

  while (page <= 100000) {
    const response = await request(
      {
        page,
        limit: 100,
      },
      signal
    );

    if (!Array.isArray(response.departments)) {
      throw new Error(
        "Invalid department response received."
      );
    }

    const previousSize = records.size;

    response.departments.forEach((item) => {
      records.set(item.departmentId, {
        ...item,
        id: item.departmentId,
        employeeCount: item.employeeCount ?? 0,
      });
    });

    if (!response.pagination?.hasNextPage) {
      return Array.from(records.values());
    }

    if (records.size === previousSize) {
      throw new Error(
        "Department pagination failed."
      );
    }

    page += 1;
  }

  throw new Error("Department page limit exceeded.");
}

// Error Handling

export function getDepartmentError(error) {
  const response = error.response?.data;

  if (
    Array.isArray(response?.errors) &&
    response.errors.length
  ) {
    return response.errors.join(" ");
  }

  if (error.code === "ERR_NETWORK") {
    return "Unable to connect to the backend.";
  }

  if (error.code === "ECONNABORTED") {
    return "Request timed out. Please try again.";
  }

  return (
    response?.message ||
    error.message ||
    "Department operation failed."
  );
}