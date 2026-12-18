import {
  useState,
  useContext,
  useEffect,
} from "react";

import { useOutletContext } from "react-router-dom";

import {
  Building2,
  Users,
  UserCheck,
  Plus,
  Search,
  Pencil,
  Trash2,
  SearchX,
  MapPin,
  RefreshCw,
  RotateCcw,
  LoaderCircle,
  CircleAlert,
  Building,
} from "lucide-react";

import toast from "react-hot-toast";

import DepartmentContext from "../context/DepartmentContext";

import DepartmentModal from "../components/DepartmentModal";

import { useAuth } from "../context/AuthContext";

import {
  createDepartment,
  updateDepartment,
  deleteDepartment,
  restoreDepartment,
  loadDepartments,
  getDepartmentError,
} from "../services/departmentService";

// ========================================
// DEPARTMENT MANAGEMENT
// ========================================

function Departments() {

  const { user } = useAuth();

  const isAdmin =
    user?.role?.toLowerCase() === "admin";

  // Employee Directory

  const directory = useOutletContext();

  const employees = Array.isArray(directory?.rows)
    ? directory.rows
    : [];

  // Department Context

  const {
    departments: departmentRecords,
    loading,
    error,
    reloadDepartments,
    savePreferences,
  } = useContext(DepartmentContext);

  const departments = Array.isArray(departmentRecords)
    ? departmentRecords
    : [];

  // States

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("All");

  const [showModal, setShowModal] = useState(false);

  const [editDepartment, setEditDepartment] =
    useState(null);

  const [busy, setBusy] = useState(false);

  const [showDeleted, setShowDeleted] =
    useState(false);

  const [deletedDepartments, setDeletedDepartments] =
    useState([]);

  const [deletedLoading, setDeletedLoading] =
    useState(false);

  const [deletedError, setDeletedError] =
    useState("");

  const [version, setVersion] = useState(0);

  // ========================================
  // DEPARTMENT COLORS
  // ========================================

  const colorStyles = {

    blue: {
      bg: "bg-blue-50",
      text: "text-blue-600",
      line: "bg-blue-600",
    },

    purple: {
      bg: "bg-purple-50",
      text: "text-purple-600",
      line: "bg-purple-600",
    },

    emerald: {
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      line: "bg-emerald-600",
    },

    orange: {
      bg: "bg-orange-50",
      text: "text-orange-600",
      line: "bg-orange-500",
    },

    pink: {
      bg: "bg-pink-50",
      text: "text-pink-600",
      line: "bg-pink-600",
    },

    cyan: {
      bg: "bg-cyan-50",
      text: "text-cyan-600",
      line: "bg-cyan-600",
    },

  };

  // ========================================
  // NORMALIZE TEXT
  // ========================================

  function normalize(value) {

    return String(value || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();

  }

  // ========================================
  // GET DEPARTMENT EMPLOYEES
  // ========================================

  function getMembers(name) {

    return employees.filter(
      (employee) =>
        normalize(employee.department) ===
        normalize(name)
    );

  }

  // ========================================
  // GET DEPARTMENT HEAD
  // ========================================

  function getDepartmentHead(department) {

    if (!department?.headId) {
      return null;
    }

    return employees.find(
      (employee) =>
        String(employee.id) ===
          String(department.headId) &&
        normalize(employee.department) ===
          normalize(department.name) &&
        ["Active", "On Leave"].includes(
          employee.status
        )
    ) || null;

  }

  // ========================================
  // DELETED DEPARTMENTS
  // ========================================

  useEffect(() => {

    if (!showDeleted || !isAdmin) return;

    const controller = new AbortController();

    async function fetchDeleted() {

      try {

        setDeletedLoading(true);

        setDeletedError("");

        const data = await loadDepartments(
          true,
          controller.signal
        );

        if (!controller.signal.aborted) {

          setDeletedDepartments(
            Array.isArray(data) ? data : []
          );

        }

      } catch (error) {

        if (!controller.signal.aborted) {
          setDeletedError(
            getDepartmentError(error)
          );
        }

      } finally {

        if (!controller.signal.aborted) {
          setDeletedLoading(false);
        }

      }

    }

    fetchDeleted();

    return () => controller.abort();

  }, [showDeleted, isAdmin, version]);

  // ========================================
  // REFRESH
  // ========================================

  function refreshData() {

    reloadDepartments();

    directory?.reload?.();

    if (showDeleted) {
      setVersion((previous) => previous + 1);
    }

  }

  // ========================================
  // ADD DEPARTMENT
  // ========================================

  async function handleAdd(data, preferences) {

    const response = await createDepartment(data);

    const id = response?.department?.departmentId;

    if (id) {
      savePreferences(id, preferences);
    }

    setSearch("");

    setStatus("All");

    reloadDepartments();

    toast.success(
      "Department added successfully!"
    );

  }

  // ========================================
  // UPDATE DEPARTMENT
  // ========================================

  async function handleUpdate(data, preferences) {

    await updateDepartment(
      editDepartment.id,
      data
    );

    savePreferences(
      editDepartment.id,
      preferences
    );

    reloadDepartments();

    directory?.reload?.();

    toast.success(
      "Department updated successfully!"
    );

  }

  // ========================================
  // DELETE DEPARTMENT
  // ========================================

  async function handleDelete(department) {

    if (!isAdmin || busy) return;

    if (department.employeeCount > 0) {

      toast.error(
        "Transfer linked employees before deleting this department."
      );

      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${department.name}?`
    );

    if (!confirmed) return;

    try {

      setBusy(true);

      await deleteDepartment(department.id);

      reloadDepartments();

      toast.success(
        "Department deleted successfully!"
      );

    } catch (error) {

      toast.error(
        getDepartmentError(error)
      );

    } finally {

      setBusy(false);

    }

  }

  // ========================================
  // RESTORE DEPARTMENT
  // ========================================

  async function handleRestore(department) {

    if (!isAdmin || busy) return;

    if (
      !window.confirm(
        `Restore ${department.name} department?`
      )
    ) {
      return;
    }

    try {

      setBusy(true);

      await restoreDepartment(department.id);

      refreshData();

      toast.success(
        "Department restored successfully!"
      );

    } catch (error) {

      toast.error(
        getDepartmentError(error)
      );

    } finally {

      setBusy(false);

    }

  }

  // ========================================
  // SEARCH AND FILTER
  // ========================================

  const currentDepartments = showDeleted
    ? deletedDepartments
    : departments;

  const keyword = normalize(search);

  const filteredDepartments =
    currentDepartments.filter((department) => {

      const head = getDepartmentHead(department);

      const matchesSearch = [
        department.name,
        department.id,
        department.code,
        department.location,
        department.description,
        head?.name,
      ].some((value) =>
        normalize(value).includes(keyword)
      );

      const matchesStatus =
        status === "All" ||
        department.status === status;

      return matchesSearch && matchesStatus;

    });

  // ========================================
  // STATISTICS
  // ========================================

  const stats = [

    {
      title: "Total Departments",
      value: departments.length,
      icon: Building2,
      color: "bg-blue-50 text-blue-600",
    },

    {
      title: "Active Departments",
      value: departments.filter(
        (item) => item.status === "Active"
      ).length,
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },

    {
      title: "Assigned Employees",
      value: departments.reduce(
        (total, item) =>
          total + (Number(item.employeeCount) || 0),
        0
      ),
      icon: Users,
      color: "bg-purple-50 text-purple-600",
    },

    {
      title: "Inactive Departments",
      value: departments.filter(
        (item) => item.status === "Inactive"
      ).length,
      icon: Building,
      color: "bg-orange-50 text-orange-600",
    },

  ];

  const pageLoading = showDeleted
    ? deletedLoading
    : loading;

  const pageError = showDeleted
    ? deletedError
    : error;

  return (

    <div className="p-4 md:p-6 lg:p-8">

      {/* Add Department Modal */}

      {showModal && (

        <DepartmentModal
          department={null}
          employees={employees}
          onClose={() => setShowModal(false)}
          onSave={handleAdd}
        />

      )}

      {/* Edit Department Modal */}

      {editDepartment && (

        <DepartmentModal
          department={editDepartment}
          employees={employees}
          onClose={() => setEditDepartment(null)}
          onSave={handleUpdate}
        />

      )}

      {/* Header */}

      <div
        className="
          flex flex-col xl:flex-row
          xl:items-center justify-between
          gap-5 mb-8
        "
      >

        <div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Department Management
          </h1>

          <p className="text-slate-500 mt-2">
            Manage departments and employee assignments.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={refreshData}
            disabled={busy || pageLoading}
            className="
              flex items-center gap-2
              bg-white border border-slate-300
              px-4 py-3 rounded-xl
              text-slate-700 font-medium
              cursor-pointer
            "
          >

            <RefreshCw
              size={18}
              className={
                pageLoading ? "animate-spin" : ""
              }
            />

            Refresh

          </button>

          {isAdmin && (

            <button
              disabled={busy}
              onClick={() => {

                setShowDeleted(!showDeleted);

                setSearch("");

                setStatus("All");

              }}
              className="
                flex items-center gap-2
                bg-white border border-slate-300
                px-4 py-3 rounded-xl
                text-slate-700 font-medium
                cursor-pointer
              "
            >

              <Trash2 size={18} />

              {showDeleted
                ? "Back to Departments"
                : "Deleted Departments"}

            </button>

          )}

          {!showDeleted && (

            <button
              disabled={busy || loading}
              onClick={() => setShowModal(true)}
              className="
                flex items-center gap-2
                bg-blue-600 hover:bg-blue-700
                px-5 py-3 rounded-xl
                text-white font-medium
                cursor-pointer shadow-sm
              "
            >

              <Plus size={20} />

              Add Department

            </button>

          )}

        </div>

      </div>

      {/* Loading */}

      {pageLoading ? (

        <div
          className="
            bg-white border border-slate-200
            rounded-2xl p-16 text-center
          "
        >

          <LoaderCircle
            size={42}
            className="animate-spin text-blue-600 mx-auto"
          />

          <p className="mt-4 text-slate-500">
            Loading departments...
          </p>

        </div>

      ) : pageError ? (

        <div
          className="
            bg-white rounded-2xl
            border border-red-200
            p-10 text-center
          "
        >

          <CircleAlert
            size={42}
            className="text-red-500 mx-auto"
          />

          <h2 className="text-xl font-bold mt-4">
            Unable to load departments
          </h2>

          <p className="text-red-600 mt-3">
            {pageError}
          </p>

          <button
            onClick={refreshData}
            className="
              mt-5 bg-blue-600 text-white
              rounded-xl px-5 py-3 cursor-pointer
            "
          >
            Try Again
          </button>

        </div>

      ) : (

        <>

          {/* Statistics Cards */}

          {!showDeleted && (

            <div
              className="
                grid grid-cols-1
                sm:grid-cols-2
                xl:grid-cols-4
                gap-5 mb-7
              "
            >

              {stats.map((item) => {

                const Icon = item.icon;

                return (

                  <div
                    key={item.title}
                    className="
                      bg-white rounded-2xl
                      border border-slate-200
                      p-5 shadow-sm
                    "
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
                        className={`p-3 rounded-xl ${item.color}`}
                      >

                        <Icon size={25} />

                      </div>

                    </div>

                  </div>

                );

              })}

            </div>

          )}

          {/* Search and Filter */}

          <div
            className="
              flex flex-col lg:flex-row
              lg:items-center justify-between
              gap-5 bg-white
              border border-slate-200
              rounded-2xl p-5 mb-6
            "
          >

            <div>

              <h2 className="text-xl font-bold text-slate-900">

                {showDeleted
                  ? "Deleted Departments"
                  : "All Departments"}

              </h2>

              <p className="text-sm text-slate-500 mt-1">

                {filteredDepartments.length} departments

              </p>

            </div>

            <div className="flex flex-col sm:flex-row gap-3">

              <div className="relative">

                <Search
                  size={19}
                  className="
                    absolute left-4 top-3.5
                    text-slate-400
                  "
                />

                <input
                  type="search"
                  placeholder="Search departments..."
                  aria-label="Search departments"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  className="
                    w-full sm:w-72
                    border border-slate-200
                    bg-white rounded-xl
                    pl-11 pr-4 py-3
                    outline-none
                    focus:ring-2 focus:ring-blue-500
                  "
                />

              </div>

              <select
                value={status}
                aria-label="Filter by status"
                onChange={(event) =>
                  setStatus(event.target.value)
                }
                className="
                  border border-slate-200
                  rounded-xl px-4 py-3
                  bg-white text-slate-700
                "
              >

                <option value="All">
                  All Status
                </option>

                <option value="Active">
                  Active
                </option>

                <option value="Inactive">
                  Inactive
                </option>

              </select>

            </div>

          </div>

          {/* Employee Directory Error */}

          {directory?.error && (

            <p className="mb-5 p-4 bg-orange-50 text-orange-700 rounded-xl">
              Employee details could not be loaded.
              Refresh to retry.
            </p>

          )}

          {/* Department Cards */}

          <div
            className="
              grid grid-cols-1
              md:grid-cols-2
              xl:grid-cols-3 gap-6
            "
          >

            {filteredDepartments.map((department) => {

              const members = getMembers(
                department.name
              );

              const head = getDepartmentHead(
                department
              );

              const colors =
                colorStyles[department.color] ||
                colorStyles.blue;

              return (

                <div
                  key={department.id}
                  className="
                    min-w-0 bg-white
                    border border-slate-200
                    rounded-2xl shadow-sm
                    overflow-hidden
                    hover:shadow-lg transition
                  "
                >

                  <div
                    className={`h-1.5 ${colors.line}`}
                  />

                  <div className="p-5 sm:p-6">

                    {/* Card Header */}

                    <div className="flex items-center justify-between">

                      <div
                        className={`
                          p-4 rounded-2xl
                          ${colors.bg}
                          ${colors.text}
                        `}
                      >

                        <Building2 size={27} />

                      </div>

                      <div className="flex items-center gap-2">

                        {showDeleted ? (

                          <button
                            disabled={busy}
                            onClick={() =>
                              handleRestore(department)
                            }
                            className="
                              flex items-center gap-2
                              bg-blue-50 text-blue-700
                              px-4 py-2 rounded-xl
                              cursor-pointer
                            "
                          >

                            <RotateCcw size={18} />
                            Restore

                          </button>

                        ) : (

                          <>

                            <button
                              disabled={busy}
                              aria-label="Edit department"
                              onClick={() =>
                                setEditDepartment(department)
                              }
                              className="
                                p-2.5 rounded-xl
                                bg-emerald-50
                                text-emerald-700
                                cursor-pointer
                              "
                            >

                              <Pencil size={19} />

                            </button>

                            {isAdmin && (

                              <button
                                disabled={busy}
                                aria-label="Delete department"
                                onClick={() =>
                                  handleDelete(department)
                                }
                                className="
                                  p-2.5 rounded-xl
                                  bg-red-50 text-red-600
                                  cursor-pointer
                                "
                              >

                                <Trash2 size={19} />

                              </button>

                            )}

                          </>

                        )}

                      </div>

                    </div>

                    {/* Department Information */}

                    <h2
                      className="
                        text-xl font-bold
                        text-slate-900 mt-5
                        break-words
                      "
                    >

                      {department.name}

                    </h2>

                    <div className="flex items-center flex-wrap gap-3 mt-3">

                      <span className="text-sm font-semibold text-blue-600">
                        {department.id}
                      </span>

                      <span
                        className="
                          text-xs px-3 py-1
                          bg-slate-100 rounded-full
                          text-slate-700
                        "
                      >
                        {department.code}
                      </span>

                      <span
                        className={`
                          text-xs font-semibold
                          px-3 py-1 rounded-full
                          ${
                            department.status === "Active"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }
                        `}
                      >

                        {department.status}

                      </span>

                    </div>

                    <p
                      className="
                        text-sm text-slate-500
                        mt-4 min-h-12 break-words
                      "
                    >

                      {department.description ||
                        "No description available."}

                    </p>

                    <div className="flex items-center gap-2 text-sm text-slate-500 mt-3">

                      <MapPin size={17} />

                      {department.location ||
                        "Location not specified"}

                    </div>

                    {!showDeleted && (

                      <>

                        {/* Department Head */}

                        <div className="mt-5 p-4 rounded-xl bg-slate-50">

                          <p className="text-xs text-slate-500 mb-3">
                            Department Head
                          </p>

                          <div className="flex items-center gap-3">

                            <div
                              className="
                                w-11 h-11 rounded-full
                                bg-blue-50 text-blue-600
                                flex items-center
                                justify-center font-bold
                                shrink-0
                              "
                            >

                              {head?.avatar || (
                                <UserCheck size={20} />
                              )}

                            </div>

                            <div>

                              <h3 className="font-semibold text-slate-900">

                                {head?.name ||
                                  "Not Assigned"}

                              </h3>

                              <p className="text-sm text-slate-500">

                                {head?.designation ||
                                  "No department head"}

                              </p>

                            </div>

                          </div>

                        </div>

                        {/* Total Employees */}

                        <div
                          className="
                            flex items-center justify-between
                            gap-3 mt-5 pt-5
                            border-t border-slate-200
                          "
                        >

                          <div>

                            <p className="text-sm text-slate-500">
                              Total Employees
                            </p>

                            <h3 className="text-2xl font-bold mt-1">

                              {department.employeeCount ??
                                members.length}

                            </h3>

                          </div>

                          <div className="flex -space-x-3">

                            {members
                              .slice(0, 3)
                              .map((employee) => (

                                <div
                                  key={employee.id}
                                  title={employee.name}
                                  className={`
                                    w-9 h-9 rounded-full
                                    border-2 border-white
                                    flex items-center
                                    justify-center
                                    text-xs font-bold
                                    ${
                                      employee.color ||
                                      "bg-blue-100 text-blue-700"
                                    }
                                  `}
                                >

                                  {employee.avatar ||
                                    employee.name?.charAt(0)}

                                </div>

                              ))}

                            {members.length > 3 && (

                              <div
                                className="
                                  w-9 h-9 rounded-full
                                  bg-slate-100
                                  flex items-center
                                  justify-center
                                  text-xs font-bold
                                "
                              >

                                +{members.length - 3}

                              </div>

                            )}

                          </div>

                        </div>

                      </>

                    )}

                  </div>

                </div>

              );

            })}

          </div>

          {/* Empty Departments */}

          {filteredDepartments.length === 0 && (

            <div
              className="
                bg-white border border-slate-200
                rounded-2xl p-12 text-center
              "
            >

              <SearchX
                size={50}
                className="mx-auto text-slate-400"
              />

              <h2 className="text-xl font-semibold mt-5">
                No departments found
              </h2>

              <p className="text-slate-500 mt-2">

                {showDeleted
                  ? "No deleted departments available."
                  : "Try another search or create a department."}

              </p>

            </div>

          )}

        </>

      )}

    </div>

  );

}

export default Departments;