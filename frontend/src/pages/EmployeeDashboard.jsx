import {
  useState,
  useEffect,
} from "react";

import { Link } from "react-router-dom";

import toast from "react-hot-toast";

import {
  Clock3,
  RefreshCw,
  CalendarDays,
  CalendarPlus,
  LogIn,
  LogOut,
  FileText,
  ChartColumn,
  ArrowRight,
  BriefcaseBusiness,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import api from "../config/api";

import {
  useRead,
  Notice,
  Download,
  Pager,
} from "../components/Workspace";

// ========================================
// INDIA TIMEZONE
// ========================================

const zone = {
  timeZone: "Asia/Kolkata",
};

// ========================================
// PROGRESS BAR
// ========================================

function Meter({
  value,
  max,
  color = "var(--accent)",
}) {
  const percentage = max
    ? Math.max(
        0,
        Math.min(100, (value / max) * 100)
      )
    : 0;

  return (
    <div className="meter">
      <span
        style={{
          background: color,
          width: `${percentage}%`,
        }}
      />
    </div>
  );
}

// ========================================
// TODAY'S SHIFT
// ========================================

function Shift({ row, refresh }) {
  const [extraMinutes, setExtraMinutes] =
    useState(0);

  const [busy, setBusy] = useState(false);

  const active = row.status === "Checked In";

  const canCheckIn =
    row.status === "Not Checked In";

  useEffect(() => {
    if (!active) {
      return;
    }

    const start = Date.now();

    const timer = setInterval(() => {
      setExtraMinutes(
        Math.floor((Date.now() - start) / 60000)
      );
    }, 15000);

    return () => clearInterval(timer);
  }, [active]);

  const minutes =
    (Number(row.workingMinutes) || 0) +
    (active ? extraMinutes : 0);

  const hours = Math.floor(minutes / 60);

  const remainingMinutes = minutes % 60;

  // Check-in and Check-out

  async function markAttendance() {
    if (busy) {
      return;
    }

    if (
      active &&
      !window.confirm(
        "Are you sure you want to check out?"
      )
    ) {
      return;
    }

    setBusy(true);

    try {
      const result = await api.post(
        active
          ? "/attendance/check-out"
          : "/attendance/check-in",
        {}
      );

      toast.success(
        result.data.message ||
          "Attendance updated successfully"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to update attendance"
      );
    } finally {
      setBusy(false);
      refresh();
    }
  }

  return (
    <section className="td-box space-y-5">

      <div className="td-row justify-between">

        <div className="td-row">

          <div className="p-3 rounded-xl bg-blue-50">
            <Clock3
              size={23}
              className="text-blue-600"
            />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Today's Shift
            </h2>

            <p className="emp-note">
              Daily attendance
            </p>
          </div>

        </div>

        <div className="td-row">

          <span
            className={`
              rounded-full px-3 py-1.5
              text-sm font-semibold
              ${
                active
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-blue-50 text-blue-700"
              }
            `}
          >
            {row.status}
          </span>

          {(active || canCheckIn) && (
            <button
              type="button"
              disabled={busy}
              onClick={markAttendance}
              className="
                td-btn primary
                flex items-center gap-2
                disabled:opacity-60
              "
            >
              {active ? (
                <LogOut size={18} />
              ) : (
                <LogIn size={18} />
              )}

              {busy
                ? "Saving..."
                : active
                ? "Check Out"
                : "Check In"}
            </button>
          )}

        </div>

      </div>

      {/* Working Duration */}

      <div
        className="
          flex flex-col
          sm:flex-row
          sm:items-center
          gap-5 sm:gap-10
        "
      >

        <div className="shrink-0">

          <h3 className="text-3xl font-bold">
            {hours}h {remainingMinutes}m
          </h3>

          <p className="emp-note mt-1">
            Worked · 8h target
          </p>

        </div>

        <div className="flex-1 space-y-3">

          <Meter value={minutes} max={480} />

          <div className="td-row justify-between">

            <span className="emp-note">
              Check In · {row.checkIn || "—"}
            </span>

            <span className="emp-note">
              Check Out · {row.checkOut || "—"}
            </span>

          </div>

        </div>

      </div>

    </section>
  );
}

// ========================================
// EMPLOYEE DASHBOARD
// ========================================

function EmployeeDashboard() {
  const { user } = useAuth();

  const [now, setNow] = useState(
    () => new Date()
  );

  const [selectedMonth, setSelectedMonth] =
    useState("");

  const [page, setPage] = useState(1);

  // Update current time

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  const date = now.toLocaleDateString(
    "sv-SE",
    zone
  );

  const currentMonth = date.slice(0, 7);

  const month = selectedMonth || currentMonth;

  const year = date.slice(0, 4);

  // ========================================
  // BACKEND API DATA
  // ========================================

  const today = useRead(
    "/attendance/today",
    { date }
  );

  const row = today.data?.attendance;

  const balance = useRead(
    "/leaves/balance",
    { year }
  );

  const employeeId =
    row?.employeeId ||
    balance.data?.employee?.employeeId;

  const report = useRead(
    employeeId
      ? `/attendance/monthly/${employeeId}`
      : null,
    { month }
  );

  const history = useRead(
    "/payroll/history",
    {
      page,
      limit: 3,
    }
  );

  const summary = report.data?.summary;

  const employee =
    report.data?.employee ||
    balance.data?.employee;

  // ========================================
  // LEAVE BALANCE
  // ========================================

  const paidLeaves = Object.entries(
    balance.data?.balances || {}
  ).filter(
    ([, value]) =>
      value?.totalAllowed != null
  );

  const totalAvailable = paidLeaves.reduce(
    (total, [, value]) =>
      total +
      (Number(value.availableToApply) || 0),
    0
  );

  // ========================================
  // ATTENDANCE GRAPH
  // ========================================

  const bars = (
    report.data?.attendance || []
  )
    .filter(
      (record) =>
        record.checkOut &&
        record.checkOut !== "—" &&
        record.checkOut !== "-"
    )
    .slice(-10)
    .map((record) => {
      const numbers = String(
        record.workingHours || "0h 0m"
      ).match(/\d+/g) || [];

      const hours = Number(numbers[0]) || 0;

      const minutes = Number(numbers[1]) || 0;

      return {
        ...record,
        minutes: hours * 60 + minutes,
      };
    });

  const maximumMinutes = Math.max(
    480,
    ...bars.map((item) => item.minutes)
  );

  // ========================================
  // GREETING
  // ========================================

  const hour = Number(
    now.toLocaleString("en-GB", {
      ...zone,
      hour: "2-digit",
      hourCycle: "h23",
    })
  );

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
      ? "Good afternoon"
      : "Good evening";

  const firstName =
    user?.name?.trim().split(/\s+/)[0] ||
    "Employee";

  // Refresh all dashboard data

  function refreshDashboard() {
    today.reload();
    report.reload();
    balance.reload();
    history.reload();
    setNow(new Date());
  }

  return (
    <div className="td-page">

      {/* Welcome Header */}

      <div className="td-row justify-between">

        <div>

          <h1 className="td-title">
            {greeting}, {firstName}
          </h1>

          <div className="flex items-center gap-2 mt-2">

            <BriefcaseBusiness
              size={17}
              className="text-slate-500 shrink-0"
            />

            <p className="emp-note">
              {[
                employee?.designation,
                employee?.department,
                employeeId,
              ]
                .filter(Boolean)
                .join(" · ") ||
                "Your personal workspace"}
            </p>

          </div>

        </div>

        <div className="td-row">

          <Link
            to="/leave"
            className="td-btn flex items-center gap-2"
          >
            <CalendarPlus size={18} />
            Request Leave
          </Link>

          <button
            type="button"
            onClick={refreshDashboard}
            aria-label="Refresh dashboard"
            title="Refresh dashboard"
            className="td-btn"
          >
            <RefreshCw size={18} />
          </button>

        </div>

      </div>

      {/* Today's Shift */}

      <Notice query={today} />

      {row && (
        <Shift
          key={`${row.date}-${row.status}`}
          row={row}
          refresh={refreshDashboard}
        />
      )}

      {/* Attendance and Leave */}

      <div
        className="
          grid grid-cols-1
          xl:grid-cols-[1.25fr_1fr]
          gap-5
        "
      >

        {/* Monthly Attendance */}

        <section className="td-box space-y-5">

          <div className="td-row justify-between">

            <div className="td-row">

              <ChartColumn
                size={23}
                className="text-blue-600"
              />

              <h2 className="text-xl font-bold">
                My Attendance
              </h2>

            </div>

            <input
              type="month"
              aria-label="Attendance month"
              className="td-field"
              max={currentMonth}
              value={month}
              onChange={(event) =>
                setSelectedMonth(event.target.value)
              }
            />

          </div>

          <Notice query={report} />

          {summary && (
            <>

              {/* Attendance Statistics */}

              <div className="grid grid-cols-3 gap-2">

                <div className="bg-emerald-50 rounded-xl p-3">

                  <p className="text-xs sm:text-sm text-emerald-700">
                    Present
                  </p>

                  <h3 className="text-2xl font-bold mt-1">
                    {summary.presentDays}
                  </h3>

                </div>

                <div className="bg-red-50 rounded-xl p-3">

                  <p className="text-xs sm:text-sm text-red-700">
                    Absent
                  </p>

                  <h3 className="text-2xl font-bold mt-1">
                    {summary.absentDays}
                  </h3>

                </div>

                <div className="bg-orange-50 rounded-xl p-3">

                  <p className="text-xs sm:text-sm text-orange-700">
                    On Leave
                  </p>

                  <h3 className="text-2xl font-bold mt-1">
                    {summary.leaveDays}
                  </h3>

                </div>

              </div>

              {/* Working Hours Graph */}

              <p className="emp-note">
                Hours worked · Last 10 completed shifts
              </p>

              {bars.length > 0 ? (
                <div className="pb-7">

                  <div className="hours">

                    {bars.map((item) => (
                      <div
                        key={item.date}
                        title={
                          item.date +
                          " · " +
                          item.workingHours
                        }
                        aria-label={
                          item.date +
                          " " +
                          item.workingHours
                        }
                        role="img"
                        style={{
                          height: `${
                            Math.max(
                              1,
                              (item.minutes /
                                maximumMinutes) *
                                100
                            )
                          }%`,
                        }}
                      >
                        <small>
                          {item.date.slice(-2)}
                        </small>
                      </div>
                    ))}

                  </div>

                </div>
              ) : (
                <div
                  className="
                    py-12 text-center
                    rounded-xl bg-slate-50
                  "
                >
                  <ChartColumn
                    size={35}
                    className="mx-auto text-slate-400 mb-3"
                  />

                  <p className="emp-note">
                    No completed shifts this month.
                  </p>
                </div>
              )}

              {/* Attendance Footer */}

              <div className="td-row justify-between">

                <div>
                  <p className="emp-note">
                    Total working hours
                  </p>

                  <p className="font-bold text-lg">
                    {summary.totalWorkingHours}
                  </p>
                </div>

                <Link
                  to="/attendance"
                  className="emp-link flex items-center gap-1"
                >
                  View attendance
                  <ArrowRight size={16} />
                </Link>

              </div>

            </>
          )}

        </section>

        {/* Leave Balance */}

        <section className="td-box space-y-6">

          <div className="td-row justify-between">

            <div className="td-row">

              <CalendarDays
                size={23}
                className="text-blue-600"
              />

              <h2 className="text-xl font-bold">
                Leave Balance
              </h2>

            </div>

            <Link
              to="/leave"
              className="emp-link"
            >
              View all →
            </Link>

          </div>

          <Notice query={balance} />

          {paidLeaves.map(
            ([label, value], index) => (
              <div
                key={label}
                className="space-y-3"
              >

                <div className="td-row justify-between">

                  <p className="font-semibold">
                    {label}
                  </p>

                  <span className="emp-note">
                    {value.availableToApply} of{" "}
                    {value.totalAllowed} days
                  </span>

                </div>

                <Meter
                  value={value.availableToApply}
                  max={value.totalAllowed}
                  color={
                    [
                      "var(--accent)",
                      "#10b8a0",
                      "#a78bfa",
                    ][index % 3]
                  }
                />

              </div>
            )
          )}

          {balance.data && (
            <div
              className="
                bg-slate-50 rounded-xl
                p-5 flex items-center gap-4
              "
            >

              <CalendarDays
                size={27}
                className="text-blue-600 shrink-0"
              />

              <div>

                <h3 className="text-2xl font-bold">
                  {totalAvailable} days
                </h3>

                <p className="emp-note">
                  Available paid leave ·{" "}
                  {balance.data.year}
                </p>

              </div>

            </div>
          )}

          <Link
            to="/leave"
            className="
              td-btn primary w-full
              flex items-center justify-center gap-2
            "
          >
            <CalendarPlus size={19} />

            Apply for Leave
          </Link>

        </section>

      </div>

      {/* Payslip Section */}

      <section className="td-box space-y-4">

        <div className="td-row">

          <div className="bg-blue-50 p-3 rounded-xl">
            <FileText
              size={23}
              className="text-blue-600"
            />
          </div>

          <div>

            <h2 className="text-xl font-bold">
              My Payslips
            </h2>

            <p className="emp-note">
              VividNex Innovations Private Limited
            </p>

          </div>

        </div>

        <Notice query={history} />

        {history.data?.payments?.map((payment) => (
          <div
            key={payment._id}
            className="
              flex flex-col sm:flex-row
              sm:items-center
              justify-between gap-4
              py-4 border-t border-slate-200
            "
          >

            <div className="flex items-center gap-3">

              <div className="p-3 rounded-xl bg-slate-50">
                <FileText
                  size={22}
                  className="text-slate-600"
                />
              </div>

              <div>

                <h3 className="font-semibold">

                  {new Date(
                    payment.month + "-01T00:00:00Z"
                  ).toLocaleDateString("en-IN", {
                    ...zone,
                    month: "long",
                    year: "numeric",
                  })}

                </h3>

                <p className="emp-note">

                  {payment.paymentDate
                    ? "Paid on " +
                      new Date(
                        payment.paymentDate
                      ).toLocaleDateString(
                        "en-IN",
                        zone
                      )
                    : "Payment recorded"}

                </p>

              </div>

            </div>

            <div className="td-row justify-between">

              <span
                className="
                  bg-emerald-50
                  text-emerald-700
                  rounded-full
                  px-3 py-1.5
                  text-sm font-semibold
                "
              >
                Paid
              </span>

              <Download
                type="pdf"
                path={`/payroll/${payment._id}/payslip`}
                name={
                  "VividNex_" +
                  payment.employeeId +
                  "_" +
                  payment.month
                }
              >
                Download PDF
              </Download>

            </div>

          </div>
        ))}

        {history.data?.payments?.length === 0 && (
          <div className="text-center py-10">

            <FileText
              size={38}
              className="mx-auto text-slate-400 mb-3"
            />

            <h3 className="font-semibold">
              No payslips available
            </h3>

            <p className="emp-note mt-2">
              Your payslips will appear after payroll
              is processed.
            </p>

          </div>
        )}

        <Pager
          info={history.data?.pagination}
          onPage={setPage}
        />

      </section>

    </div>
  );
}

export default EmployeeDashboard;