import { useState } from "react";

import {
  useNavigate,
  useOutletContext,
} from "react-router-dom";

import toast from "react-hot-toast";

import {
  Users,
  UserCheck,
  UserX,
  CalendarDays,
  UserPlus,
  Eye,
  Pencil,
  Trash2,
  Mail,
  Phone,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  SearchX,
  SlidersHorizontal,
  RefreshCw,
  LoaderCircle,
  CircleAlert,
  X,
} from "lucide-react";

import EmployeeFormModal from "../components/EmployeeFormModal";

import DeleteEmployeeModal from "../components/DeleteEmployeeModal";

import { useAuth } from "../context/AuthContext";

import useDirectory from "../hooks/useDirectory";

import * as service from "../services/employeeService";

function Employees() {
  const navigate = useNavigate();

  const { user } = useAuth();

  const isAdmin =
    user?.role?.toLowerCase() === "admin";

  const activeDirectory = useOutletContext();

  const [showDeleted, setShowDeleted] =
    useState(false);

  const deletedDirectory = useDirectory(
    isAdmin && showDeleted,
    isAdmin,
    true
  );

  const directory = showDeleted
    ? deletedDirectory
    : activeDirectory;

  const employees = directory.rows;

  // Modal States

  const [showModal, setShowModal] = useState(false);

  const [editEmployee, setEditEmployee] =
    useState(null);

  const [deleteEmployee, setDeleteEmployee] =
    useState(null);

  const [busy, setBusy] = useState(false);

  const [deleteError, setDeleteError] = useState("");

  // Search and Filters

  const [search, setSearch] = useState("");

  const [department, setDepartment] =
    useState("All");

  const [status, setStatus] = useState("All");

  const [sortBy, setSortBy] = useState("default");

  // Pagination

  const [currentPage, setCurrentPage] =
    useState(1);

  const [rowsPerPage, setRowsPerPage] =
    useState(5);

  const showSalary =
    isAdmin &&
    employees.some((employee) =>
      employee.salary != null
    );

  // Clear Filters

  function clearFilters() {
    setSearch("");
    setDepartment("All");
    setStatus("All");
    setSortBy("default");
    setCurrentPage(1);
  }

  // Create Employee

  async function handleAddEmployee(data) {
    await service.createEmployee(data);

    clearFilters();

    activeDirectory.reload();

    toast.success("Employee added successfully!");
  }

  // View Employee

  function handleViewEmployee(id) {
    navigate(`/employees/${encodeURIComponent(id)}`);
  }

  // Load Employee for Editing

  async function handleEditEmployee(id) {
    if (busy) return;

    try {
      setBusy(true);

      const employee = await service.loadProfile(
        id,
        isAdmin
      );

      setEditEmployee(employee);

    } catch (error) {
      toast.error(service.errorMessage(error));

    } finally {
      setBusy(false);
    }
  }

  // Update Employee

  async function handleUpdateEmployee(data) {
    await service.updateEmployee(
      editEmployee.id,
      data
    );

    activeDirectory.reload();

    toast.success("Employee updated successfully!");
  }

  // Delete Employee

  async function handleDeleteEmployee(id) {
    if (busy || !isAdmin) return;

    try {
      setBusy(true);

      setDeleteError("");

      await service.deleteEmployee(id);

      setDeleteEmployee(null);

      activeDirectory.reload();

      toast.success("Employee deleted successfully!");

    } catch (error) {
      setDeleteError(service.errorMessage(error));

    } finally {
      setBusy(false);
    }
  }

  // Restore Employee

  async function handleRestoreEmployee(employee) {
    if (busy || !isAdmin) return;

    const confirmed = window.confirm(
      `Restore ${employee.name} (${employee.id})?`
    );

    if (!confirmed) return;

    try {
      setBusy(true);

      await service.restoreEmployee(employee.id);

      activeDirectory.reload();

      deletedDirectory.reload();

      toast.success("Employee restored successfully!");

    } catch (error) {
      toast.error(service.errorMessage(error));

    } finally {
      setBusy(false);
    }
  }

  // Statistics

  const stats = [
    {
      title: "Total Employees",
      value: employees.length,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Employees",
      value: employees.filter(
        (item) => item.status === "Active"
      ).length,
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Inactive Employees",
      value: employees.filter(
        (item) => item.status === "Inactive"
      ).length,
      icon: UserX,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "On Leave",
      value: employees.filter(
        (item) => item.status === "On Leave"
      ).length,
      icon: CalendarDays,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  const statusStyles = {
    Active: "bg-emerald-50 text-emerald-700",
    Inactive: "bg-red-50 text-red-700",
    "On Leave": "bg-orange-50 text-orange-700",
    Resigned: "bg-slate-100 text-slate-700",
    Terminated: "bg-rose-100 text-rose-700",
  };

  const departments = [
    ...new Set(
      employees
        .map((item) => item.department)
        .filter(Boolean)
    ),
  ].sort();

  // Search

  const searchText = search.trim().toLowerCase();

  const filteredEmployees = employees.filter(
    (employee) => {
      const matchesSearch = [
        employee.name,
        employee.email,
        employee.id,
        employee.phone,
        employee.designation,
        employee.department,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(searchText)
      );

      const matchesDepartment =
        department === "All" ||
        employee.department === department;

      const matchesStatus =
        status === "All" ||
        employee.status === status;

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesStatus
      );
    }
  );

  // Sorting

  const sortedEmployees = [...filteredEmployees];

  if (sortBy === "salaryLow") {
    sortedEmployees.sort(
      (a, b) =>
        (a.salary ?? Infinity) -
        (b.salary ?? Infinity)
    );
  }

  if (sortBy === "salaryHigh") {
    sortedEmployees.sort(
      (a, b) =>
        (b.salary ?? -Infinity) -
        (a.salary ?? -Infinity)
    );
  }

  if (sortBy === "nameAZ") {
    sortedEmployees.sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  if (sortBy === "nameZA") {
    sortedEmployees.sort((a, b) =>
      b.name.localeCompare(a.name)
    );
  }

  if (sortBy === "newest") {
    sortedEmployees.sort(
      (a, b) =>
        new Date(b.joiningDate) -
        new Date(a.joiningDate)
    );
  }

  if (sortBy === "oldest") {
    sortedEmployees.sort(
      (a, b) =>
        new Date(a.joiningDate) -
        new Date(b.joiningDate)
    );
  }

  // Pagination

  const totalPages = Math.max(
    1,
    Math.ceil(sortedEmployees.length / rowsPerPage)
  );

  const page = Math.min(currentPage, totalPages);

  const startIndex = (page - 1) * rowsPerPage;

  const endIndex = startIndex + rowsPerPage;

  const currentEmployees = sortedEmployees.slice(
    startIndex,
    endIndex
  );

  const firstPage = Math.max(
    1,
    Math.min(page - 2, totalPages - 4)
  );

  const pageNumbers = Array.from(
    { length: Math.min(5, totalPages) },
    (_, index) => firstPage + index
  );

  function formatSalary(salary) {
    if (salary == null) return "—";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(salary);
  }

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }
    );
  }

  const selectStyle =
    "border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 bg-white outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer";

  return (
    <div className="p-4 md:p-6 lg:p-8">

      {/* Add Modal */}

      {showModal && (
        <EmployeeFormModal
          employee={null}
          employees={employees}
          onClose={() => setShowModal(false)}
          onSave={handleAddEmployee}
        />
      )}

      {/* Edit Modal */}

      {editEmployee && (
        <EmployeeFormModal
          employee={editEmployee}
          employees={employees}
          onClose={() => setEditEmployee(null)}
          onSave={handleUpdateEmployee}
        />
      )}

      {/* Delete Modal */}

      {deleteEmployee && isAdmin && (
        <DeleteEmployeeModal
          employee={deleteEmployee}
          busy={busy}
          error={deleteError}
          onClose={() => setDeleteEmployee(null)}
          onDelete={handleDeleteEmployee}
        />
      )}

      {/* Header */}

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 mb-8">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            Employee Management
          </h1>

          <p className="text-slate-500 mt-2">
            {showDeleted
              ? "View and restore deleted employees."
              : "Manage your employees and organization details."}
          </p>

        </div>

        <div className="flex items-center flex-wrap gap-3">

          <button
            onClick={directory.reload}
            disabled={busy || directory.loading}
            className="flex items-center gap-2 px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={18}
              className={
                directory.loading
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh
          </button>

          {isAdmin && (
            <button
              disabled={busy}
              onClick={() => {
                clearFilters();
                setShowDeleted(!showDeleted);
              }}
              className="flex items-center gap-2 px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium hover:bg-slate-50"
            >
              <Trash2 size={18} />

              {showDeleted
                ? "Back to Directory"
                : "Deleted Employees"}
            </button>
          )}

          {!showDeleted && (
            <button
              onClick={() => setShowModal(true)}
              disabled={
                busy ||
                directory.loading ||
                Boolean(directory.error)
              }
              className="flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-medium shadow-md hover:bg-blue-700 transition cursor-pointer disabled:opacity-50"
            >
              <UserPlus size={20} />

              Add Employee
            </button>
          )}

        </div>

      </div>

      {/* Loading */}

      {directory.loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 flex flex-col items-center gap-4">

          <LoaderCircle
            size={42}
            className="animate-spin text-blue-600"
          />

          <p className="text-slate-600 font-medium">
            Loading employees...
          </p>

        </div>
      ) : directory.error ? (
        <div className="bg-white rounded-2xl border border-red-200 p-12 flex flex-col items-center gap-4 text-center">

          <CircleAlert
            size={48}
            className="text-red-500"
          />

          <h2 className="text-xl font-bold text-slate-900">
            Unable to load employees
          </h2>

          <p className="text-red-600">
            {directory.error}
          </p>

          <button
            onClick={directory.reload}
            className="px-5 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
          >
            Try Again
          </button>

        </div>
      ) : (
        <>

          {/* Statistics */}

          {!showDeleted && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

              {stats.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all duration-300"
                  >

                    <div className="flex items-center justify-between gap-3">

                      <div>

                        <p className="text-slate-500 text-sm font-medium">
                          {item.title}
                        </p>

                        <h2 className="text-3xl font-bold text-slate-900 mt-2">
                          {item.value}
                        </h2>

                      </div>

                      <div
                        className={`p-4 rounded-2xl ${item.color}`}
                      >
                        <Icon size={27} />
                      </div>

                    </div>

                  </div>
                );
              })}

            </div>
          )}

          {/* Employee Directory */}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

            <div className="flex items-center justify-between flex-wrap gap-4 p-6 border-b border-slate-200">

              <div className="flex items-center gap-3">

                <div className="p-3 bg-blue-50 rounded-xl">
                  <Users
                    size={25}
                    className="text-blue-600"
                  />
                </div>

                <div>

                  <h2 className="text-xl font-bold text-slate-900">
                    {showDeleted
                      ? "Deleted Employees"
                      : "Employee Directory"}
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    Search and manage employee records.
                  </p>

                </div>

              </div>

              <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">
                {filteredEmployees.length} of{" "}
                {employees.length} Employees
              </div>

            </div>

            {/* Filters */}

            <div className="p-5 border-b border-slate-200">

              <div className="flex items-center gap-2 mb-4">

                <SlidersHorizontal
                  size={19}
                  className="text-slate-600"
                />

                <h3 className="font-semibold text-slate-800">
                  Search & Filters
                </h3>

              </div>

              <div className="flex flex-wrap gap-3">

                <div className="relative flex-1 min-w-[220px]">

                  <Search
                    size={19}
                    className="absolute left-4 top-3.5 text-slate-400"
                  />

                  <input
                    type="text"
                    placeholder="Search name, ID, email..."
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full pl-11 pr-10 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                  />

                  {search && (
                    <button
                      onClick={() => {
                        setSearch("");
                        setCurrentPage(1);
                      }}
                      aria-label="Clear search"
                      className="absolute right-3 top-3.5 text-slate-400"
                    >
                      <X size={19} />
                    </button>
                  )}

                </div>

                <select
                  value={department}
                  aria-label="Department filter"
                  onChange={(event) => {
                    setDepartment(event.target.value);
                    setCurrentPage(1);
                  }}
                  className={selectStyle}
                >
                  <option value="All">
                    All Departments
                  </option>

                  {departments.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <select
                  value={status}
                  aria-label="Status filter"
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setCurrentPage(1);
                  }}
                  className={selectStyle}
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Resigned">Resigned</option>
                  <option value="Terminated">Terminated</option>
                </select>

                <select
                  value={sortBy}
                  aria-label="Sort employees"
                  onChange={(event) => {
                    setSortBy(event.target.value);
                    setCurrentPage(1);
                  }}
                  className={selectStyle}
                >
                  <option value="default">Sort By</option>
                  <option value="nameAZ">Name A-Z</option>
                  <option value="nameZA">Name Z-A</option>

                  {showSalary && (
                    <>
                      <option value="salaryLow">
                        Salary Low to High
                      </option>

                      <option value="salaryHigh">
                        Salary High to Low
                      </option>
                    </>
                  )}

                  <option value="newest">
                    Newest Joining
                  </option>

                  <option value="oldest">
                    Oldest Joining
                  </option>
                </select>

                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 px-4 py-3 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-100"
                >
                  <RotateCcw size={18} />
                  Reset
                </button>

              </div>

            </div>

            {/* Employee Table */}

            <div className="overflow-x-auto">

              <table className="w-full text-left whitespace-nowrap">

                <thead className="bg-slate-50 border-b border-slate-200">

                  <tr className="text-sm text-slate-600">

                    <th className="px-6 py-4">
                      Employee
                    </th>

                    <th className="px-5 py-4">
                      Contact
                    </th>

                    <th className="px-5 py-4">
                      Department
                    </th>

                    <th className="px-5 py-4">
                      Joining Date
                    </th>

                    {showSalary && (
                      <th className="px-5 py-4">
                        Monthly Salary
                      </th>
                    )}

                    <th className="px-5 py-4">
                      Status
                    </th>

                    <th className="px-5 py-4 text-center">
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-slate-100">

                  {currentEmployees.map((employee) => (
                    <tr
                      key={employee.id}
                      className="hover:bg-slate-50 transition"
                    >

                      {/* Employee */}

                      <td className="px-6 py-5">

                        <button
                          disabled={showDeleted}
                          onClick={() =>
                            handleViewEmployee(employee.id)
                          }
                          className="flex items-center gap-3 text-left"
                        >

                          <div
                            className={`w-12 h-12 rounded-full flex items-center justify-center font-bold shrink-0 ${employee.color}`}
                          >
                            {employee.avatar}
                          </div>

                          <div>

                            <h3 className="font-semibold text-slate-900 hover:text-blue-600">
                              {employee.name}
                            </h3>

                            <p className="text-sm text-blue-600 mt-1">
                              {employee.id}
                            </p>

                          </div>

                        </button>

                      </td>

                      {/* Contact */}

                      <td className="px-5 py-5">

                        <div className="flex items-center gap-2 text-sm text-slate-700">

                          <Mail size={16} />

                          {employee.email}

                        </div>

                        <div className="flex items-center gap-2 text-sm text-slate-500 mt-2">

                          <Phone size={16} />

                          {employee.phone}

                        </div>

                      </td>

                      {/* Department */}

                      <td className="px-5 py-5">

                        <p className="font-medium text-slate-800">
                          {employee.department}
                        </p>

                        <p className="text-sm text-slate-500 mt-1">
                          {employee.designation}
                        </p>

                      </td>

                      {/* Joining Date */}

                      <td className="px-5 py-5 text-sm text-slate-700">
                        {formatDate(employee.joiningDate)}
                      </td>

                      {/* Salary */}

                      {showSalary && (
                        <td className="px-5 py-5 font-semibold text-slate-900">
                          {formatSalary(employee.salary)}
                        </td>
                      )}

                      {/* Status */}

                      <td className="px-5 py-5">

                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${
                            statusStyles[employee.status] ||
                            "bg-slate-100 text-slate-700"
                          }`}
                        >
                          <span className="w-2 h-2 bg-current rounded-full" />

                          {employee.status}

                        </span>

                      </td>

                      {/* Actions */}

                      <td className="px-5 py-5">

                        <div className="flex items-center justify-center gap-2">

                          {showDeleted ? (
                            <button
                              disabled={busy}
                              onClick={() =>
                                handleRestoreEmployee(employee)
                              }
                              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white disabled:opacity-50"
                            >
                              <RotateCcw size={17} />
                              Restore
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() =>
                                  handleViewEmployee(employee.id)
                                }
                                title="View Employee"
                                aria-label={`View ${employee.name}`}
                                className="p-2.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition cursor-pointer"
                              >
                                <Eye size={18} />
                              </button>

                              <button
                                disabled={busy}
                                onClick={() =>
                                  handleEditEmployee(employee.id)
                                }
                                title="Edit Employee"
                                aria-label={`Edit ${employee.name}`}
                                className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition cursor-pointer disabled:opacity-50"
                              >
                                <Pencil size={18} />
                              </button>

                              {isAdmin && (
                                <button
                                  disabled={busy}
                                  onClick={() => {
                                    setDeleteError("");
                                    setDeleteEmployee(employee);
                                  }}
                                  title="Delete Employee"
                                  aria-label={`Delete ${employee.name}`}
                                  className="p-2.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition cursor-pointer disabled:opacity-50"
                                >
                                  <Trash2 size={18} />
                                </button>
                              )}
                            </>
                          )}

                        </div>

                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>

            {/* Empty State */}

            {currentEmployees.length === 0 && (
              <div className="flex flex-col items-center justify-center text-center p-14">

                <div className="p-5 bg-slate-100 rounded-full">

                  <SearchX
                    size={42}
                    className="text-slate-400"
                  />

                </div>

                <h3 className="text-xl font-bold text-slate-900 mt-5">
                  No employees found
                </h3>

                <p className="text-slate-500 mt-2">
                  {employees.length === 0
                    ? showDeleted
                      ? "No deleted employees."
                      : "Add your first employee to get started."
                    : "Try changing your search or filters."}
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-5 flex items-center gap-2 text-blue-600 font-medium"
                >
                  <RotateCcw size={18} />
                  Reset Filters
                </button>

              </div>
            )}

            {/* Pagination */}

            {sortedEmployees.length > 0 && (
              <div className="flex items-center justify-between flex-wrap gap-5 p-5 border-t border-slate-200">

                <div className="flex items-center gap-4 flex-wrap">

                  <p className="text-sm text-slate-600">
                    Showing {startIndex + 1}–
                    {Math.min(
                      endIndex,
                      sortedEmployees.length
                    )}{" "}
                    of {sortedEmployees.length} employees
                  </p>

                  <select
                    value={rowsPerPage}
                    aria-label="Rows per page"
                    onChange={(event) => {
                      setRowsPerPage(
                        Number(event.target.value)
                      );

                      setCurrentPage(1);
                    }}
                    className="border border-slate-200 px-3 py-2 rounded-lg text-sm"
                  >
                    <option value={5}>5 rows</option>
                    <option value={10}>10 rows</option>
                    <option value={20}>20 rows</option>
                    <option value={50}>50 rows</option>
                  </select>

                </div>

                <nav className="flex items-center gap-2">

                  <button
                    disabled={page === 1}
                    onClick={() =>
                      setCurrentPage(page - 1)
                    }
                    aria-label="Previous page"
                    className="p-2 border border-slate-200 rounded-lg disabled:opacity-40"
                  >
                    <ChevronLeft size={20} />
                  </button>

                  {pageNumbers.map((number) => (
                    <button
                      key={number}
                      onClick={() =>
                        setCurrentPage(number)
                      }
                      className={`w-10 h-10 rounded-lg font-medium transition ${
                        number === page
                          ? "bg-blue-600 text-white"
                          : "border border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {number}
                    </button>
                  ))}

                  <button
                    disabled={page === totalPages}
                    onClick={() =>
                      setCurrentPage(page + 1)
                    }
                    aria-label="Next page"
                    className="p-2 border border-slate-200 rounded-lg disabled:opacity-40"
                  >
                    <ChevronRight size={20} />
                  </button>

                </nav>

              </div>
            )}

          </div>

        </>
      )}

    </div>
  );
}

export default Employees;