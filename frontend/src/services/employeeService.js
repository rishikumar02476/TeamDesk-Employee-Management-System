import api from "../config/api";

// ==========================================
// EMPLOYEE API BASE URL
// ==========================================

const BASE_URL = "/employees";

// ==========================================
// GET ALL EMPLOYEES
// ==========================================

export const getEmployees = async (
  params = {},
  signal
) => {
  const response = await api.get(BASE_URL, {
    params,
    signal,
  });

  return response.data;
};

// ==========================================
// GET SINGLE EMPLOYEE
// ==========================================

export const getEmployeeById = async (
  id,
  signal
) => {
  const response = await api.get(
    `${BASE_URL}/${encodeURIComponent(id)}`,
    { signal }
  );

  return response.data;
};

// ==========================================
// CREATE EMPLOYEE
// ==========================================

export const createEmployee = async (
  employeeData
) => {
  const response = await api.post(
    BASE_URL,
    employeeData
  );

  return response.data;
};

// ==========================================
// UPDATE EMPLOYEE
// ==========================================

export const updateEmployee = async (
  id,
  employeeData
) => {
  const response = await api.patch(
    `${BASE_URL}/${encodeURIComponent(id)}`,
    employeeData
  );

  return response.data;
};

// ==========================================
// SOFT DELETE EMPLOYEE
// ==========================================

export const deleteEmployee = async (id) => {
  const response = await api.delete(
    `${BASE_URL}/${encodeURIComponent(id)}`
  );

  return response.data;
};

// ==========================================
// GET DELETED EMPLOYEES
// ==========================================

export const getDeletedEmployees = async (
  params = {},
  signal
) => {
  const response = await api.get(
    `${BASE_URL}/deleted`,
    {
      params,
      signal,
    }
  );

  return response.data;
};

// ==========================================
// RESTORE EMPLOYEE
// ==========================================

export const restoreEmployee = async (id) => {
  const response = await api.patch(
    `${BASE_URL}/${encodeURIComponent(id)}/restore`
  );

  return response.data;
};

// ==========================================
// GET EMPLOYEE STATISTICS
// ==========================================

export const getEmployeeStats = async () => {
  const response = await api.get(
    `${BASE_URL}/stats`
  );

  return response.data;
};

// ==========================================
// HANDLE BACKEND ERRORS
// ==========================================

export function errorMessage(error) {
  const response = error.response?.data;

  if (
    Array.isArray(response?.errors) &&
    response.errors.length > 0
  ) {
    return response.errors
      .map((item) =>
        typeof item === "string"
          ? item
          : item.message || "Invalid information"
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
    "Something went wrong."
  );
}

// ==========================================
// FORMAT EMPLOYEE DATA FOR FRONTEND
// ==========================================

export function asEmployee(
  employee,
  isAdmin = false
) {
  const employeeId =
    employee?.employeeId ||
    employee?.id ||
    employee?._id;

  if (!employeeId || !employee?.name) {
    throw new Error(
      "Invalid employee information received."
    );
  }

  const name = employee.name.trim();

  // Generate Avatar

  const avatar = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  // Format Salary

  const salary =
    isAdmin &&
    employee.salary !== undefined &&
    employee.salary !== null &&
    employee.salary !== "" &&
    Number.isSafeInteger(Number(employee.salary))
      ? Number(employee.salary)
      : null;

  return {
    id: String(employeeId),

    employeeId: String(employeeId),

    mongoId: employee._id || employee.id || null,

    name,

    email: employee.email || "",

    phone: String(employee.phone || ""),

    department:
      employee.department?.name ||
      employee.department ||
      "",

    designation: employee.designation || "",

    joiningDate: employee.joiningDate
      ? String(employee.joiningDate).slice(0, 10)
      : "",

    status: employee.status || "",

    salary,

    employmentType:
      employee.employmentType || "",

    workMode: employee.workMode || "",

    profileImage: employee.profileImage || "",

    avatar,

    color: "bg-blue-100 text-blue-700",
  };
}

// ==========================================
// LOAD SINGLE EMPLOYEE PROFILE
// ==========================================

export async function loadProfile(
  id,
  isAdmin = false,
  signal
) {
  const response = await getEmployeeById(
    id,
    signal
  );

  const employee =
    response.employee ||
    response.data?.employee ||
    response.data ||
    response;

  return asEmployee(employee, isAdmin);
}

// ==========================================
// LOAD EMPLOYEE DIRECTORY
// ==========================================

export async function loadDirectory({
  deleted = false,
  admin = false,
  signal,
} = {}) {
  const fetchEmployees = deleted
    ? getDeletedEmployees
    : getEmployees;

  const employeeMap = new Map();

  const limit = 50;

  for (let page = 1; page <= 500; page++) {
    const response = await fetchEmployees(
      {
        page,
        limit,
      },
      signal
    );

    const data = response.data ?? response;

    const employees = Array.isArray(data)
      ? data
      : data.employees ??
        data.deletedEmployees ??
        data.items ??
        data.results ??
        response.employees ??
        response.deletedEmployees;

    if (!Array.isArray(employees)) {
      throw new Error(
        "Employee list format is incorrect. Check backend response."
      );
    }

    const pagination =
      response.pagination ??
      data.pagination ??
      response.meta?.pagination ??
      response.meta ??
      data;

    const totalPages = Number(
      pagination.totalPages ??
      pagination.pages ??
      response.totalPages
    );

    const totalEmployees = Number(
      pagination.totalEmployees ??
      pagination.totalRecords ??
      pagination.total ??
      response.total
    );

    const hasNextPage =
      pagination.hasNextPage ??
      pagination.hasNext;

    const previousSize = employeeMap.size;

    // Format and store employees

    employees.forEach((employee) => {
      const formattedEmployee = asEmployee(
        employee,
        admin
      );

      employeeMap.set(
        formattedEmployee.id,
        formattedEmployee
      );
    });

    // Prevent repeated API pages

    if (
      employees.length > 0 &&
      employeeMap.size === previousSize
    ) {
      throw new Error(
        "Repeated employee page received."
      );
    }

    // Check remaining pages

    let morePages;

    if (Number.isFinite(totalPages)) {
      morePages = page < totalPages;

    } else if (typeof hasNextPage === "boolean") {
      morePages = hasNextPage;

    } else if (Number.isFinite(totalEmployees)) {
      morePages = employeeMap.size < totalEmployees;

    } else {
      morePages = employees.length >= limit;
    }

    if (!morePages) {
      return Array.from(employeeMap.values());
    }

    if (employees.length === 0) {
      throw new Error(
        "Employee pagination information is incorrect."
      );
    }
  }

  throw new Error(
    "Employee directory exceeds the loading limit."
  );
}