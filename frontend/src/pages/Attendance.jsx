import {
  useState,
  useEffect,
} from "react";

import { useOutletContext } from "react-router-dom";

import toast from "react-hot-toast";

import {
  CalendarCheck,
  Users,
  UserCheck,
  UserX,
  Clock3,
  LogIn,
  LogOut,
  Search,
  RefreshCw,
  LoaderCircle,
  CalendarDays,
  CircleAlert,
  History,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import useApiData from "../hooks/useApiData";

import {
  getAttendance,
  getAttendanceStats,
  getTodayAttendance,
  checkInEmployee,
  checkOutEmployee,
  getMonthlyAttendance,
  getAttendanceHistory,
  getAttendanceError,
} from "../services/attendanceService";

// India Date

function getIndiaDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// Monthly Report Request

function monthlyRequest(params, signal) {
  return getMonthlyAttendance(
    params.employeeId,
    { month: params.month },
    signal
  );
}

// History Request

function historyRequest(params, signal) {
  return getAttendanceHistory(
    params.employeeId,
    {
      page: params.page,
      limit: 10,
    },
    signal
  );
}

const statusColors = {
  Present: "bg-emerald-50 text-emerald-700",
  Absent: "bg-red-50 text-red-700",
  "Checked In": "bg-blue-50 text-blue-700",
  "Half Day": "bg-orange-50 text-orange-700",
  "Short Hours": "bg-rose-50 text-rose-700",
  "On Leave": "bg-purple-50 text-purple-700",
  "Not Checked In": "bg-slate-100 text-slate-600",
  Weekend: "bg-slate-100 text-slate-500",
};

function Attendance() {
  const { user } = useAuth();

  const directory = useOutletContext();

  const employees = directory.rows;

  const isManagement = ["admin", "hr"].includes(
    user?.role?.toLowerCase()
  );

  const [today, setToday] = useState(getIndiaDate);

  const [date, setDate] = useState(getIndiaDate);

  const [clock, setClock] = useState(new Date());

  const [search, setSearch] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  const [department, setDepartment] =
    useState("");

  const [status, setStatus] = useState("");

  const [late, setLate] = useState("");

  const [page, setPage] = useState(1);

  const [busy, setBusy] = useState("");

  const [selectedEmployee, setSelectedEmployee] =
    useState(null);

  const [month, setMonth] = useState(
    getIndiaDate().slice(0, 7)
  );

  const [historyPage, setHistoryPage] =
    useState(1);

  const [reportType, setReportType] =
    useState("monthly");

  // Digital Clock

  useEffect(() => {
    const timer = setInterval(() => {
      setClock(new Date());

      setToday(getIndiaDate());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Debounced Search

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(search.trim());

      setPage(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  const daily = useApiData(
    getAttendance,
    {
      date,
      search: searchTerm,
      department,
      status,
      late,
      page,
      limit: 10,
    },
    isManagement && Boolean(date)
  );

  const statistics = useApiData(
    getAttendanceStats,
    {
      date,
      department,
    },
    isManagement && Boolean(date)
  );

  const personal = useApiData(
    getTodayAttendance,
    { date: today },
    !isManagement
  );

  const monthly = useApiData(
    monthlyRequest,
    {
      employeeId: selectedEmployee?.employeeId,
      month,
    },
    Boolean(selectedEmployee && month) &&
      reportType === "monthly"
  );

  const history = useApiData(
    historyRequest,
    {
      employeeId: selectedEmployee?.employeeId,
      page: historyPage,
    },
    Boolean(selectedEmployee) &&
      reportType === "history"
  );

  const currentRequest = isManagement
    ? daily
    : personal;

  const records = isManagement
    ? daily.data?.attendance || []
    : personal.data?.attendance
    ? [personal.data.attendance]
    : [];

  const stats = statistics.data?.stats;

  const pagination = daily.data?.pagination;

  const departments = [
    ...new Set(
      employees.map((employee) => employee.department)
    ),
  ].filter(Boolean).sort();

  // Refresh

  function refreshAttendance() {
    if (isManagement) {
      daily.reload();

      statistics.reload();
    } else {
      personal.reload();
    }

    if (selectedEmployee) {
      monthly.reload();

      history.reload();
    }
  }

  // Check In / Check Out

  async function handleAttendance(record, action) {
    if (busy) return;

    if (record.date !== getIndiaDate()) {
      toast.error(
        "Attendance can only be marked for today."
      );

      return;
    }

    const label =
      action === "in" ? "Check In" : "Check Out";

    if (
      !window.confirm(
        `${label} for ${record.employeeName} (${record.employeeId})?`
      )
    ) {
      return;
    }

    try {
      setBusy(record.employeeId);

      const payload = isManagement
        ? { employeeId: record.employeeId }
        : {};

      const response =
        action === "in"
          ? await checkInEmployee(payload)
          : await checkOutEmployee(payload);

      toast.success(
        response.message || `${label} successful`
      );

      refreshAttendance();

    } catch (error) {
      toast.error(getAttendanceError(error));

      refreshAttendance();

    } finally {
      setBusy("");
    }
  }

  function openReport(record) {
    setSelectedEmployee(record);

    setReportType("monthly");

    setHistoryPage(1);

    setMonth(record.date.slice(0, 7));
  }

  function resetFilters() {
    setSearch("");
    setSearchTerm("");
    setDepartment("");
    setStatus("");
    setLate("");
    setPage(1);
    setDate(getIndiaDate());
  }

  const cards = [
    {
      title: "Total Employees",
      value: stats?.totalEmployees,
      Icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Present",
      value: stats?.present,
      Icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Absent",
      value: stats?.absent,
      Icon: UserX,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Late Arrivals",
      value: stats?.lateArrivals,
      Icon: Clock3,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Checked In",
      value: stats?.checkedIn,
      Icon: LogIn,
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      title: "On Leave",
      value: stats?.onLeave,
      Icon: CalendarDays,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  const report =
    reportType === "monthly" ? monthly : history;

  const reportRows =
    reportType === "monthly"
      ? monthly.data?.attendance || []
      : history.data?.history || [];

  const summary = monthly.data?.summary;

  const inputStyle =
    "bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="p-4 md:p-6 lg:p-8">

      {/* Header */}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            Attendance Management
          </h1>

          <p className="text-slate-500 mt-2">
            Track working hours and attendance records.
          </p>

        </div>

        <div className="flex flex-wrap items-center gap-3">

          {isManagement && (
            <input
              type="date"
              aria-label="Attendance date"
              value={date}
              max={today}
              onChange={(event) => {
                setDate(event.target.value || today);
                setPage(1);
              }}
              className={inputStyle}
            />
          )}

          <button
            onClick={refreshAttendance}
            disabled={
              currentRequest.loading || Boolean(busy)
            }
            className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-5 py-3 font-medium text-slate-700 hover:bg-slate-50"
          >

            <RefreshCw
              size={19}
              className={
                currentRequest.loading
                  ? "animate-spin"
                  : ""
              }
            />

            Refresh

          </button>

        </div>

      </div>

      {/* Attendance Banner */}

      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-blue-900 to-blue-600 p-7 lg:p-9 rounded-2xl mb-7 text-white">

        <div className="absolute -right-20 -top-28 w-80 h-80 border-[45px] border-white/10 rounded-full" />

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">

          <div>

            <div className="flex items-center gap-2 text-blue-100">

              <CalendarCheck size={22} />

              Attendance Overview

            </div>

            <h2 className="text-2xl font-bold mt-4">
              {isManagement ? date : today}
            </h2>

            <p className="text-sm text-blue-200 mt-2">
              Office starts at 9:30 AM IST
            </p>

          </div>

          <div>

            <p className="text-blue-100">
              Current Time
            </p>

            <h2 className="text-3xl font-bold mt-4 tabular-nums">

              {clock.toLocaleTimeString("en-IN", {
                timeZone: "Asia/Kolkata",
                hour12: true,
              })}

            </h2>

            <p className="text-sm text-blue-200 mt-2">
              Indian Standard Time
            </p>

          </div>

          <div>

            <p className="text-blue-100">
              {isManagement
                ? "Attendance Rate"
                : "Today's Status"}
            </p>

            <h2 className="text-3xl font-bold mt-4">

              {isManagement
                ? stats
                  ? `${stats.attendancePercentage}%`
                  : "—"
                : personal.data?.attendance?.status ||
                  "—"}

            </h2>

            <p className="text-sm text-blue-200 mt-2">
              {isManagement
                ? "Selected date and department"
                : personal.data?.attendance
                    ?.workingHours || "—"}
            </p>

          </div>

        </div>

      </div>

      {/* Statistics */}

      {isManagement && (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-7">

          {cards.map(({ title, value, Icon, color }) => (
            <div
              key={title}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition"
            >

              <div
                className={`inline-flex rounded-xl p-3 ${color}`}
              >
                <Icon size={23} />
              </div>

              <p className="text-sm text-slate-500 mt-4">
                {title}
              </p>

              <h2 className="text-3xl font-bold text-slate-900 mt-2">
                {value ?? "—"}
              </h2>

            </div>
          ))}

        </div>
      )}

      {isManagement && statistics.error && (
        <p className="p-4 mb-5 bg-red-50 text-red-700 rounded-xl">
          {statistics.error}
        </p>
      )}

      {/* Attendance Records */}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        <div className="p-6 border-b border-slate-200">

          <h2 className="text-xl font-bold text-slate-900">
            {isManagement
              ? "Attendance Records"
              : "My Attendance"}
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Working hours and status are calculated by the server.
          </p>

        </div>

        {/* Filters */}

        {isManagement && (
          <div className="flex flex-wrap gap-3 p-5 border-b border-slate-200">

            <div className="relative flex-1 min-w-[200px]">

              <Search
                size={19}
                className="absolute left-4 top-3.5 text-slate-400"
              />

              <input
                value={search}
                maxLength={100}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search employees..."
                className={`${inputStyle} w-full pl-11`}
              />

            </div>

            <select
              value={department}
              aria-label="Department"
              onChange={(event) => {
                setDepartment(event.target.value);
                setPage(1);
              }}
              className={inputStyle}
            >
              <option value="">All Departments</option>

              {departments.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={status}
              aria-label="Attendance status"
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className={inputStyle}
            >
              <option value="">All Status</option>

              {Object.keys(statusColors).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={late}
              aria-label="Late arrival filter"
              onChange={(event) => {
                setLate(event.target.value);
                setPage(1);
              }}
              className={inputStyle}
            >
              <option value="">All Arrivals</option>
              <option value="true">Late Only</option>
            </select>

            <button
              onClick={resetFilters}
              className={inputStyle}
            >
              Reset
            </button>

          </div>
        )}

        {/* Loading and Errors */}

        {currentRequest.loading ? (
          <div className="p-14 flex justify-center">

            <LoaderCircle
              size={40}
              className="animate-spin text-blue-600"
            />

          </div>
        ) : currentRequest.error ? (
          <div className="p-10 text-center">

            <CircleAlert
              size={42}
              className="mx-auto text-red-500"
            />

            <p className="text-red-600 mt-4">
              {currentRequest.error}
            </p>

            <button
              onClick={refreshAttendance}
              className="mt-5 px-5 py-3 bg-blue-600 text-white rounded-xl"
            >
              Retry
            </button>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left whitespace-nowrap">

              <thead className="bg-slate-50 text-sm text-slate-600">

                <tr>
                  {[
                    "Employee",
                    "Department",
                    "Check In",
                    "Check Out",
                    "Working Hours",
                    "Status",
                    "Actions",
                  ].map((title) => (
                    <th key={title} className="p-5">
                      {title}
                    </th>
                  ))}
                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {records.map((record) => (
                  <tr
                    key={record.employeeId}
                    className="hover:bg-slate-50"
                  >

                    <td className="p-5">

                      <p className="font-semibold text-slate-900">
                        {record.employeeName}
                      </p>

                      <p className="text-sm text-blue-600 mt-1">
                        {record.employeeId}
                      </p>

                    </td>

                    <td className="p-5 text-slate-600">
                      {record.department || "—"}
                    </td>

                    <td className="p-5">

                      <p className="text-emerald-700 font-medium">
                        {record.checkIn || "—"}
                      </p>

                      {record.isLate && (
                        <p className="text-xs text-red-500 mt-1">
                          Late by {record.lateMinutes} min
                        </p>
                      )}

                    </td>

                    <td className="p-5 text-orange-600 font-medium">
                      {record.checkOut || "—"}
                    </td>

                    <td className="p-5 font-semibold text-slate-800">
                      {record.workingHours || "—"}
                    </td>

                    <td className="p-5">

                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          statusColors[record.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {record.status}
                      </span>

                    </td>

                    <td className="p-5">

                      <div className="flex items-center gap-2">

                        {record.date === today &&
                          record.status ===
                            "Not Checked In" && (
                            <button
                              disabled={Boolean(busy)}
                              onClick={() =>
                                handleAttendance(record, "in")
                              }
                              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <LogIn size={17} />

                              Check In
                            </button>
                          )}

                        {record.date === today &&
                          record.status ===
                            "Checked In" && (
                            <button
                              disabled={Boolean(busy)}
                              onClick={() =>
                                handleAttendance(record, "out")
                              }
                              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 text-white text-sm hover:bg-orange-600 disabled:opacity-50"
                            >
                              <LogOut size={17} />

                              Check Out
                            </button>
                          )}

                        <button
                          onClick={() => openReport(record)}
                          title="Attendance History"
                          aria-label={`History of ${record.employeeName}`}
                          className="p-2.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"
                        >
                          <History size={18} />
                        </button>

                      </div>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

            {!records.length && (
              <p className="p-12 text-center text-slate-500">
                No attendance records found.
              </p>
            )}

          </div>
        )}

        {/* Pagination */}

        {isManagement && pagination && (
          <div className="flex items-center justify-between flex-wrap gap-4 p-5 border-t border-slate-200">

            <p className="text-sm text-slate-500">
              {pagination.totalRecords} employees
            </p>

            <div className="flex items-center gap-3">

              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className={`${inputStyle} disabled:opacity-40`}
              >
                Previous
              </button>

              <span className="text-sm">
                {page} / {Math.max(1, pagination.totalPages)}
              </span>

              <button
                disabled={!pagination.hasNextPage}
                onClick={() => setPage(page + 1)}
                className={`${inputStyle} disabled:opacity-40`}
              >
                Next
              </button>

            </div>

          </div>
        )}

      </div>

      {/* Employee Attendance Report */}

      {selectedEmployee && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Attendance report"
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6"
          >

            <div className="flex justify-between items-center mb-6">

              <div>

                <h2 className="text-2xl font-bold text-slate-900">
                  {selectedEmployee.employeeName}
                </h2>

                <p className="text-sm text-blue-600 mt-1">
                  {selectedEmployee.employeeId}
                </p>

              </div>

              <button
                onClick={() => setSelectedEmployee(null)}
                aria-label="Close report"
                className="p-2 hover:bg-slate-100 rounded-xl"
              >
                <X size={24} />
              </button>

            </div>

            <div className="flex flex-wrap gap-3 mb-6">

              <button
                onClick={() => setReportType("monthly")}
                className={`px-4 py-3 rounded-xl ${
                  reportType === "monthly"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100"
                }`}
              >
                Monthly Report
              </button>

              <button
                onClick={() => setReportType("history")}
                className={`px-4 py-3 rounded-xl ${
                  reportType === "history"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100"
                }`}
              >
                History
              </button>

              {reportType === "monthly" && (
                <input
                  type="month"
                  value={month}
                  max={today.slice(0, 7)}
                  onChange={(event) =>
                    setMonth(event.target.value)
                  }
                  className={inputStyle}
                />
              )}

            </div>

            {reportType === "monthly" && summary && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">

                {[
                  ["Present", summary.presentDays],
                  ["Absent", summary.absentDays],
                  ["Half Days", summary.halfDays],
                  ["Attendance", `${summary.attendancePercentage}%`],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="bg-blue-50 rounded-xl p-4"
                  >

                    <p className="text-sm text-slate-600">
                      {label}
                    </p>

                    <h3 className="text-2xl font-bold mt-2 text-blue-700">
                      {value}
                    </h3>

                  </div>
                ))}

              </div>
            )}

            {report.loading ? (
              <p className="p-8 text-center">Loading...</p>
            ) : report.error ? (
              <p className="text-red-600">{report.error}</p>
            ) : (
              <div className="overflow-x-auto">

                <table className="w-full text-left text-sm whitespace-nowrap">

                  <thead className="bg-slate-100">

                    <tr>
                      {[
                        "Date",
                        "Check In",
                        "Check Out",
                        "Hours",
                        "Status",
                      ].map((title) => (
                        <th key={title} className="p-4">
                          {title}
                        </th>
                      ))}
                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {reportRows.map((record) => (
                      <tr key={record.date}>

                        <td className="p-4">{record.date}</td>

                        <td className="p-4">
                          {record.checkIn || "—"}
                        </td>

                        <td className="p-4">
                          {record.checkOut || "—"}
                        </td>

                        <td className="p-4">
                          {record.workingHours || "—"}
                        </td>

                        <td className="p-4">
                          {record.status}
                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

                {!reportRows.length && (
                  <p className="p-8 text-center text-slate-500">
                    No records found.
                  </p>
                )}

              </div>
            )}

            {reportType === "history" && (
              <div className="flex gap-3 justify-end mt-5">

                <button
                  disabled={historyPage <= 1}
                  onClick={() =>
                    setHistoryPage(historyPage - 1)
                  }
                  className={`${inputStyle} disabled:opacity-40`}
                >
                  Previous
                </button>

                <button
                  disabled={
                    historyPage >=
                    (history.data?.pagination?.totalPages || 1)
                  }
                  onClick={() =>
                    setHistoryPage(historyPage + 1)
                  }
                  className={`${inputStyle} disabled:opacity-40`}
                >
                  Next
                </button>

              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}

export default Attendance;