import {
  useState,
  useEffect,
  useRef,
} from "react";

import { useOutletContext } from "react-router-dom";

import toast from "react-hot-toast";

import {
  CalendarDays,
  Plus,
  Clock3,
  CheckCircle2,
  XCircle,
  RefreshCw,
  LoaderCircle,
  X,
  Check,
  Ban,
  ClipboardList,
  CircleAlert,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import useApiData from "../hooks/useApiData";

import {
  applyLeave,
  getLeaves,
  getLeaveBalance,
  getLeaveStats,
  reviewLeave,
  cancelLeave,
  getLeaveError,
} from "../services/leaveService";

const leaveTypes = [
  "Casual Leave",
  "Sick Leave",
  "Earned Leave",
  "Unpaid Leave",
];

const statusColors = {
  Pending: "bg-orange-50 text-orange-700",
  Approved: "bg-emerald-50 text-emerald-700",
  Rejected: "bg-red-50 text-red-700",
  Cancelled: "bg-slate-100 text-slate-600",
};

const inputStyle =
  "w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-800 bg-white outline-none focus:ring-2 focus:ring-blue-500";

function getIndiaDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function calculateDays(start, end) {
  if (!start || !end || start > end) return 0;

  if (start.slice(0, 4) !== end.slice(0, 4)) {
    return 0;
  }

  let count = 0;

  const current = new Date(start);
  const last = new Date(end);

  while (current <= last) {
    const day = current.getUTCDay();

    if (day !== 0 && day !== 6) {
      count++;
    }

    current.setUTCDate(current.getUTCDate() + 1);
  }

  return count;
}

// Reusable Modal

function Modal({ children, onClose, busy, title }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onClose();
      }}
      className="m-auto w-[95%] max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >

      <div className="flex items-center justify-between p-6 border-b border-slate-200">

        <h2 className="text-2xl font-bold text-slate-900">
          {title}
        </h2>

        <button
          disabled={busy}
          onClick={onClose}
          aria-label="Close"
          className="p-2 hover:bg-slate-100 rounded-xl"
        >
          <X size={22} />
        </button>

      </div>

      <div className="p-6">{children}</div>

    </dialog>
  );
}

// Main Leave Page

function Leave() {
  const { user } = useAuth();

  const directory = useOutletContext();

  const employees = directory.rows;

  const isManagement = ["admin", "hr"].includes(
    user?.role?.toLowerCase()
  );

  const today = getIndiaDate();

  const currentYear = today.slice(0, 4);

  const [selectedId, setSelectedId] = useState("");

  const [year, setYear] = useState(currentYear);

  const [status, setStatus] = useState("");

  const [type, setType] = useState("");

  const [page, setPage] = useState(1);

  const [showApply, setShowApply] = useState(false);

  const [action, setAction] = useState(null);

  const [remarks, setRemarks] = useState("");

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [form, setForm] = useState({
    employeeId: "",
    leaveType: "Casual Leave",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active"
  );

  const selectedEmployee = employees.find(
    (employee) => employee.id === selectedId
  );

  // Leave List

  const requests = useApiData(getLeaves, {
    status,
    leaveType: type,
    employeeId: isManagement ? selectedId : "",
    page,
    limit: 10,
  });

  // Statistics

  const statistics = useApiData(
    getLeaveStats,
    { year },
    isManagement
  );

  // Leave Balance

  const balance = useApiData(
    getLeaveBalance,
    {
      ...(isManagement
        ? { employeeId: selectedId }
        : {}),
      year,
    },
    !isManagement || Boolean(selectedId)
  );

  // Application Balance

  const applicationBalance = useApiData(
    getLeaveBalance,
    {
      ...(isManagement
        ? { employeeId: form.employeeId }
        : {}),
      year: form.startDate
        ? form.startDate.slice(0, 4)
        : currentYear,
    },
    showApply &&
      (!isManagement || Boolean(form.employeeId))
  );

  const leaves = requests.data?.leaves || [];

  const pagination = requests.data?.pagination;

  const stats = statistics.data?.stats;

  const balances = balance.data?.balances || {};

  const days = calculateDays(
    form.startDate,
    form.endDate
  );

  const available =
    applicationBalance.data?.balances?.[
      form.leaveType
    ]?.availableToApply;

  function refreshData() {
    requests.reload();

    if (isManagement) {
      statistics.reload();
    }

    balance.reload();
  }

  function openApplyModal() {
    setError("");

    setForm({
      employeeId:
        selectedEmployee?.status === "Active"
          ? selectedId
          : "",
      leaveType: "Casual Leave",
      startDate: "",
      endDate: "",
      reason: "",
    });

    setShowApply(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  // Apply Leave

  async function handleApply(event) {
    event.preventDefault();

    if (busy) return;

    if (isManagement && !form.employeeId) {
      setError("Select an employee.");
      return;
    }

    if (!form.startDate || !form.endDate) {
      setError("Select start and end dates.");
      return;
    }

    if (form.startDate < today) {
      setError("Past dates are not allowed.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    if (
      form.startDate.slice(0, 4) !==
      form.endDate.slice(0, 4)
    ) {
      setError(
        "Apply separately for different calendar years."
      );

      return;
    }

    if (days === 0) {
      setError("Select at least one working day.");
      return;
    }

    if (form.reason.trim().length < 5) {
      setError("Reason must contain at least 5 characters.");
      return;
    }

    if (available != null && days > available) {
      setError("Insufficient leave balance.");
      return;
    }

    const payload = {
      leaveType: form.leaveType,
      startDate: form.startDate,
      endDate: form.endDate,
      reason: form.reason.trim(),
      ...(isManagement
        ? { employeeId: form.employeeId }
        : {}),
    };

    try {
      setBusy(true);

      setError("");

      const response = await applyLeave(payload);

      toast.success(
        response.message || "Leave applied successfully!"
      );

      setShowApply(false);

      setStatus("");

      setType("");

      setPage(1);

      setYear(form.startDate.slice(0, 4));

      if (isManagement) {
        setSelectedId(form.employeeId);
      }

      refreshData();

    } catch (error) {
      setError(getLeaveError(error));

    } finally {
      setBusy(false);
    }
  }

  // Review and Cancel

  function openAction(leave, newStatus) {
    setAction({
      leave,
      status: newStatus,
    });

    setRemarks("");

    setError("");
  }

  async function handleAction(event) {
    event.preventDefault();

    if (busy || !action) return;

    if (
      action.status === "Rejected" &&
      !remarks.trim()
    ) {
      setError("Rejection reason is required.");
      return;
    }

    try {
      setBusy(true);

      setError("");

      let response;

      if (action.status === "Cancelled") {
        response = await cancelLeave(
          action.leave._id
        );

      } else {
        response = await reviewLeave(
          action.leave._id,
          action.status,
          remarks.trim()
        );
      }

      toast.success(
        response.message ||
          `Leave ${action.status.toLowerCase()} successfully`
      );

      setAction(null);

      setPage(1);

      refreshData();

    } catch (error) {
      setError(getLeaveError(error));

    } finally {
      setBusy(false);
    }
  }

  const cards = [
    {
      title: "Total Requests",
      value: stats?.totalApplications,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending",
      value: stats?.pending,
      icon: Clock3,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Approved",
      value: stats?.approved,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Rejected",
      value: stats?.rejected,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "On Leave Today",
      value: stats?.onLeaveToday,
      icon: CalendarDays,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8">

      {/* Apply Leave Modal */}

      {showApply && (
        <Modal
          title="Apply Leave"
          busy={busy}
          onClose={() => setShowApply(false)}
        >

          <form
            onSubmit={handleApply}
            className="space-y-5"
          >

            {error && (
              <p
                role="alert"
                className="p-4 rounded-xl bg-red-50 text-red-700"
              >
                {error}
              </p>
            )}

            {isManagement && (
              <div>

                <label className="block font-semibold text-sm mb-2">
                  Employee *
                </label>

                <select
                  name="employeeId"
                  value={form.employeeId}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                >
                  <option value="">Select Employee</option>

                  {activeEmployees.map((employee) => (
                    <option
                      key={employee.id}
                      value={employee.id}
                    >
                      {employee.name} ({employee.id})
                    </option>
                  ))}
                </select>

              </div>
            )}

            <div>

              <label className="block font-semibold text-sm mb-2">
                Leave Type *
              </label>

              <select
                name="leaveType"
                value={form.leaveType}
                onChange={handleChange}
                className={inputStyle}
              >

                {leaveTypes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}

              </select>

            </div>

            {applicationBalance.error && (
              <p className="text-red-600">
                {applicationBalance.error}
              </p>
            )}

            {applicationBalance.data && (
              <div className="p-4 bg-blue-50 rounded-xl text-blue-700 font-medium">

                Available Balance —{" "}
                {available === null
                  ? "Unlimited"
                  : `${available} days`}

              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>

                <label className="block font-semibold text-sm mb-2">
                  Start Date *
                </label>

                <input
                  type="date"
                  name="startDate"
                  min={today}
                  value={form.startDate}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                />

              </div>

              <div>

                <label className="block font-semibold text-sm mb-2">
                  End Date *
                </label>

                <input
                  type="date"
                  name="endDate"
                  min={form.startDate || today}
                  value={form.endDate}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                />

              </div>

            </div>

            <div className="flex justify-between items-center bg-emerald-50 rounded-xl p-4">

              <span className="font-medium text-emerald-700">
                Total Working Days
              </span>

              <span className="text-2xl font-bold text-emerald-700">
                {days}
              </span>

            </div>

            <p className="text-sm text-slate-500">
              Saturdays and Sundays are excluded.
            </p>

            <div>

              <label className="block font-semibold text-sm mb-2">
                Reason for Leave *
              </label>

              <textarea
                name="reason"
                value={form.reason}
                onChange={handleChange}
                rows={4}
                maxLength={1000}
                placeholder="Enter your leave reason..."
                required
                className={`${inputStyle} resize-none`}
              />

            </div>

            <div className="flex justify-end gap-3 pt-5 border-t border-slate-200">

              <button
                type="button"
                disabled={busy}
                onClick={() => setShowApply(false)}
                className="px-5 py-3 rounded-xl border border-slate-300"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  busy ||
                  applicationBalance.loading ||
                  Boolean(applicationBalance.error)
                }
                className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-xl font-medium disabled:opacity-50"
              >
                {busy ? (
                  <LoaderCircle
                    className="animate-spin"
                    size={19}
                  />
                ) : (
                  <CalendarDays size={19} />
                )}

                {busy ? "Submitting..." : "Submit Leave"}
              </button>

            </div>

          </form>

        </Modal>
      )}

      {/* Leave Action Modal */}

      {action && (
        <Modal
          title={
            action.status === "Approved"
              ? "Approve Leave"
              : action.status === "Rejected"
              ? "Reject Leave"
              : "Cancel Leave"
          }
          busy={busy}
          onClose={() => setAction(null)}
        >

          <form
            onSubmit={handleAction}
            className="space-y-5"
          >

            <div className="bg-slate-50 rounded-xl p-5">

              <h3 className="font-bold text-lg text-slate-900">
                {action.leave.employee?.name ||
                  action.leave.employeeId}
              </h3>

              <p className="text-blue-600 mt-2">
                {action.leave.leaveType}
              </p>

              <p className="text-sm text-slate-600 mt-2">
                {action.leave.startDate} to{" "}
                {action.leave.endDate}
              </p>

              <p className="text-sm text-slate-600 mt-2">
                {action.leave.totalDays} working days
              </p>

              <p className="text-slate-700 mt-4 break-words">
                {action.leave.reason}
              </p>

            </div>

            {error && (
              <p className="p-4 rounded-xl bg-red-50 text-red-700">
                {error}
              </p>
            )}

            {action.status !== "Cancelled" && (
              <div>

                <label className="block font-semibold text-sm mb-2">
                  Review Remarks
                  {action.status === "Rejected" && " *"}
                </label>

                <textarea
                  value={remarks}
                  onChange={(event) =>
                    setRemarks(event.target.value)
                  }
                  rows={4}
                  maxLength={500}
                  required={action.status === "Rejected"}
                  placeholder="Enter review remarks..."
                  className={`${inputStyle} resize-none`}
                />

              </div>
            )}

            <div className="flex justify-end gap-3">

              <button
                type="button"
                disabled={busy}
                onClick={() => setAction(null)}
                className="px-5 py-3 border border-slate-300 rounded-xl"
              >
                Back
              </button>

              <button
                type="submit"
                disabled={busy}
                className={`px-5 py-3 rounded-xl text-white font-medium ${
                  action.status === "Approved"
                    ? "bg-emerald-600"
                    : "bg-red-600"
                } disabled:opacity-50`}
              >
                {busy ? "Processing..." : "Confirm"}
              </button>

            </div>

          </form>

        </Modal>
      )}

      {/* Header */}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8">

        <div>

          <h1 className="text-3xl font-bold text-slate-900">
            Leave Management
          </h1>

          <p className="text-slate-500 mt-2">
            Manage leave applications and balances.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={refreshData}
            className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-xl font-medium"
          >
            <RefreshCw size={19} />

            Refresh
          </button>

          <button
            onClick={openApplyModal}
            disabled={
              isManagement &&
              (directory.loading ||
                Boolean(directory.error))
            }
            className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-xl font-medium shadow-md shadow-blue-200 hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={20} />

            Apply Leave
          </button>

        </div>

      </div>

      {/* Statistics */}

      {isManagement && (
        <>

          {statistics.error && (
            <p className="p-4 bg-red-50 text-red-700 rounded-xl mb-5">
              {statistics.error}
            </p>
          )}

          {stats?.pending > 0 && (
            <div className="flex items-center gap-3 p-4 mb-6 bg-orange-50 border border-orange-200 text-orange-700 rounded-xl">

              <CircleAlert size={21} />

              {stats.pending} leave requests pending
              review for {year}.

            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5 mb-8">

            {cards.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5"
                >

                  <div
                    className={`inline-flex p-3 rounded-xl ${item.color}`}
                  >
                    <Icon size={24} />
                  </div>

                  <p className="text-sm text-slate-500 mt-4">
                    {item.title}
                  </p>

                  <h2 className="text-3xl font-bold text-slate-900 mt-2">
                    {item.value ?? "—"}
                  </h2>

                </div>
              );
            })}

          </div>

        </>
      )}

      {/* Leave Balance */}

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-8">

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">

          <h2 className="text-xl font-bold text-slate-900">
            Leave Balance
          </h2>

          <div className="flex flex-wrap gap-3">

            {isManagement && (
              <select
                value={selectedId}
                onChange={(event) => {
                  setSelectedId(event.target.value);
                  setPage(1);
                }}
                className="border border-slate-300 rounded-xl px-4 py-3 bg-white max-w-full"
              >
                <option value="">
                  All Employees
                </option>

                {employees.map((employee) => (
                  <option
                    key={employee.id}
                    value={employee.id}
                  >
                    {employee.name} ({employee.id})
                  </option>
                ))}
              </select>
            )}

            <select
              value={year}
              onChange={(event) =>
                setYear(event.target.value)
              }
              className="border border-slate-300 rounded-xl px-4 py-3 bg-white"
            >
              {Array.from(
                new Set([
                  String(Number(currentYear) - 1),
                  currentYear,
                  String(Number(currentYear) + 1),
                  year,
                ])
              ).map((item) => (
                <option value={item} key={item}>
                  {item}
                </option>
              ))}
            </select>

          </div>

        </div>

        {isManagement && !selectedId ? (
          <div className="bg-slate-50 p-7 rounded-xl text-slate-500 text-center">
            Select an employee to view leave balance.
          </div>
        ) : balance.loading ? (
          <p className="text-slate-500">
            Loading leave balance...
          </p>
        ) : balance.error ? (
          <p className="text-red-600">{balance.error}</p>
        ) : (
          <>

            <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-blue-600 text-white rounded-2xl p-6 mb-6">

              <h2 className="text-2xl font-bold">
                {balance.data?.employee?.name}
              </h2>

              <p className="text-blue-200 mt-2">
                {balance.data?.employee?.employeeId}
                {" • "}
                {balance.data?.employee?.department}
              </p>

              <p className="text-sm mt-3 text-blue-100">
                Annual Leave Balance — {year}
              </p>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

              {Object.entries(balances).map(
                ([name, item]) => (
                  <div
                    key={name}
                    className="border border-slate-200 rounded-2xl p-5"
                  >

                    <p className="font-semibold text-slate-700">
                      {name}
                    </p>

                    <h2 className="text-3xl font-bold text-blue-600 mt-3">
                      {item.availableToApply === null
                        ? "Unlimited"
                        : item.availableToApply}
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                      Available to apply
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">

                      <div className="flex justify-between text-sm">
                        <span>Annual allowance</span>
                        <span>
                          {item.totalAllowed ?? "Unlimited"}
                        </span>
                      </div>

                      <div className="flex justify-between text-sm text-emerald-700">
                        <span>Approved</span>
                        <span>{item.approvedDays}</span>
                      </div>

                      <div className="flex justify-between text-sm text-orange-600">
                        <span>Pending</span>
                        <span>{item.pendingDays}</span>
                      </div>

                    </div>

                  </div>
                )
              )}

            </div>

          </>
        )}

      </div>

      {/* Leave Requests */}

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

        <div className="flex flex-wrap items-center justify-between gap-4 p-6 border-b border-slate-200">

          <div>

            <h2 className="text-xl font-bold text-slate-900">
              Leave Requests
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Request history across all years
            </p>

          </div>

          <div className="flex flex-wrap gap-3">

            <select
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                setPage(1);
              }}
              className="px-4 py-3 bg-white border border-slate-200 rounded-xl"
            >

              <option value="">All Leave Types</option>

              {leaveTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

            </select>

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="px-4 py-3 bg-white border border-slate-200 rounded-xl"
            >

              <option value="">All Status</option>

              {Object.keys(statusColors).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

            </select>

            <button
              onClick={() => {
                setType("");
                setStatus("");
                setSelectedId("");
                setPage(1);
              }}
              className="px-4 py-3 border border-slate-200 rounded-xl"
            >
              Reset
            </button>

          </div>

        </div>

        {requests.loading ? (
          <div className="flex justify-center p-14">
            <LoaderCircle
              size={40}
              className="animate-spin text-blue-600"
            />
          </div>
        ) : requests.error ? (
          <div className="p-10 text-center">

            <p className="text-red-600">
              {requests.error}
            </p>

            <button
              onClick={requests.reload}
              className="mt-4 px-5 py-3 bg-blue-600 rounded-xl text-white"
            >
              Retry
            </button>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-600">

                <tr>

                  {[
                    "Employee",
                    "Leave Type",
                    "Duration",
                    "Days",
                    "Reason",
                    "Status",
                    "HR Remarks",
                    "Actions",
                  ].map((title) => (
                    <th
                      key={title}
                      className="p-5 whitespace-nowrap"
                    >
                      {title}
                    </th>
                  ))}

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {leaves.map((leave) => (
                  <tr
                    key={leave._id}
                    className="hover:bg-slate-50"
                  >

                    <td className="p-5 whitespace-nowrap">

                      <p className="font-semibold text-slate-900">
                        {leave.employee?.name ||
                          leave.employeeId}
                      </p>

                      <p className="text-blue-600 mt-1">
                        {leave.employeeId}
                      </p>

                    </td>

                    <td className="p-5 whitespace-nowrap">
                      {leave.leaveType}
                    </td>

                    <td className="p-5 whitespace-nowrap">

                      <p>{leave.startDate}</p>

                      <p className="text-slate-500 mt-1">
                        to {leave.endDate}
                      </p>

                    </td>

                    <td className="p-5 font-semibold">
                      {leave.totalDays}
                    </td>

                    <td className="p-5 min-w-44 max-w-64 break-words text-slate-600">
                      {leave.reason}
                    </td>

                    <td className="p-5">

                      <span
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          statusColors[leave.status]
                        }`}
                      >
                        {leave.status}
                      </span>

                    </td>

                    <td className="p-5 min-w-36 max-w-60 break-words">

                      <p>{leave.reviewRemarks || "—"}</p>

                      {leave.reviewedBy?.name && (
                        <p className="text-xs text-slate-500 mt-1">
                          {leave.reviewedBy.name}
                        </p>
                      )}

                    </td>

                    <td className="p-5">

                      {leave.status === "Pending" ? (
                        <div className="flex items-center gap-2">

                          {isManagement && (
                            <>
                              <button
                                title="Approve"
                                aria-label="Approve leave"
                                onClick={() =>
                                  openAction(
                                    leave,
                                    "Approved"
                                  )
                                }
                                className="p-2.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-lg"
                              >
                                <Check size={19} />
                              </button>

                              <button
                                title="Reject"
                                aria-label="Reject leave"
                                onClick={() =>
                                  openAction(
                                    leave,
                                    "Rejected"
                                  )
                                }
                                className="p-2.5 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg"
                              >
                                <X size={19} />
                              </button>
                            </>
                          )}

                          <button
                            title="Cancel Leave"
                            aria-label="Cancel leave"
                            onClick={() =>
                              openAction(
                                leave,
                                "Cancelled"
                              )
                            }
                            className="p-2.5 bg-slate-100 text-slate-600 hover:bg-slate-700 hover:text-white rounded-lg"
                          >
                            <Ban size={19} />
                          </button>

                        </div>
                      ) : (
                        <span className="text-slate-400">
                          Completed
                        </span>
                      )}

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

            {!leaves.length && (
              <div className="p-14 text-center">

                <CalendarDays
                  size={48}
                  className="mx-auto text-slate-400"
                />

                <h3 className="mt-4 text-xl font-semibold text-slate-800">
                  No leave requests found
                </h3>

              </div>
            )}

          </div>
        )}

        {/* Pagination */}

        {pagination && (
          <div className="flex items-center justify-between flex-wrap gap-4 p-5 border-t border-slate-200">

            <p className="text-sm text-slate-500">
              {pagination.totalRecords} leave requests
            </p>

            <div className="flex items-center gap-3">

              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-4 py-2 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm">
                {page} / {Math.max(1, pagination.totalPages)}
              </span>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage(page + 1)}
                className="px-4 py-2 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                Next
              </button>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}

export default Leave;