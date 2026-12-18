import { useState } from "react";

import {
  Link,
  useOutletContext,
} from "react-router-dom";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

import {
  Users,
  UserCheck,
  UserX,
  CalendarDays,
  ChartColumn,
  Building2,
  CircleCheck,
  Plus,
  Download as DownloadIcon,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";

import EmployeeFormModal from "../components/EmployeeFormModal";

import {
  createEmployee,
} from "../services/employeeService";

import {
  useRead,
  Notice,
  Download,
} from "../components/Workspace";

// ========================================
// DEPARTMENT COLORS
// ========================================

const colors = [
  "#8b46f6",
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#f43f5e",
  "#0891b2",
  "#6366f1",
  "#ec4899",
];

const linkStyle =
  "text-blue-700 text-sm font-semibold hover:underline";

// ========================================
// REUSABLE DASHBOARD PANEL
// ========================================

function Panel({
  icon: Icon,
  title,
  action,
  children,
  iconColor = "text-blue-600",
}) {

  return (

    <section className="td-box transition-shadow duration-300 hover:shadow-md">

      <div className="td-row justify-between border-b border-slate-100 pb-4 mb-4">

        <h2 className="flex gap-2 items-center font-bold text-lg text-slate-900">

          <Icon
            size={23}
            className={iconColor}
          />

          {title}

        </h2>

        {action}

      </div>

      {children}

    </section>

  );
}

// ========================================
// EMPTY ATTENDANCE ILLUSTRATION
// ========================================

function CalendarIllustration() {

  return (

    <svg
      viewBox="0 0 240 145"
      className="w-52 max-w-full"
      aria-hidden="true"
    >

      <ellipse
        cx="120"
        cy="132"
        rx="106"
        ry="10"
        fill="#e0e7ff"
      />

      <path
        d="M65 128Q-5 72 38 79L64 103Q11 7 85 74M161 120Q226 15 211 72L188 98Q250 60 196 127"
        fill="#ddd6fe"
      />

      <g transform="rotate(-8 116 80)">

        <rect
          x="56"
          y="26"
          width="125"
          height="104"
          rx="14"
          fill="#3556ce"
        />

        <rect
          x="64"
          y="26"
          width="125"
          height="104"
          rx="14"
          fill="#c7d2fe"
        />

        <rect
          x="64"
          y="26"
          width="125"
          height="44"
          rx="13"
          fill="#5084ff"
        />

        <path
          d="M64 55H189V113Q189 125 176 125H77Q64 125 64 113Z"
          fill="#eff6ff"
        />

        <path
          d="M90 36V19M161 36V19"
          stroke="#809bfa"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {Array.from(
          { length: 12 },
          (_, index) => (

            <rect
              key={index}
              x={78 + (index % 4) * 25}
              y={65 + Math.floor(index / 4) * 18}
              width="17"
              height="12"
              rx="3"
              fill={
                index === 5
                  ? "#729aff"
                  : "#c7d2fe"
              }
            />

          )
        )}

      </g>

      <circle
        cx="181"
        cy="106"
        r="27"
        fill="white"
        stroke="#425ec7"
        strokeWidth="7"
      />

      <path
        d="M181 91V106L170 116"
        stroke="#425ec7"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />

    </svg>

  );
}

// ========================================
// ATTENDANCE OVERVIEW
// ========================================

function AttendanceOverview({ rows }) {

  const [months, setMonths] = useState(6);

  const points = rows.slice(-months);

  const hasData = points.some(
    (record) => record.recordedDays > 0
  );

  return (

    <Panel

      icon={ChartColumn}

      title="Attendance Overview"

      iconColor="text-blue-600"

      action={

        <select
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          aria-label="Attendance range"
          value={months}
          onChange={(event) =>
            setMonths(Number(event.target.value))
          }
        >

          <option value="6">
            Last 6 Months
          </option>

          <option value="3">
            Last 3 Months
          </option>

          <option value="1">
            This Month
          </option>

        </select>

      }

    >

      {hasData ? (

        <>

          <p className="text-sm text-slate-500 mb-4">
            Daily attendance averages by month
          </p>

          <ResponsiveContainer
            width="100%"
            height={260}
          >

            <BarChart data={points}>

              <CartesianGrid
                vertical={false}
                stroke="#e2e8f0"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 12,
                  fill: "#64748b",
                }}
              />

              <YAxis
                width={36}
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fontSize: 12,
                  fill: "#64748b",
                }}
              />

              <Tooltip
                contentStyle={{
                  borderRadius: "14px",
                  border: "1px solid #e2e8f0",
                  boxShadow:
                    "0 8px 25px rgba(0,0,0,0.08)",
                }}
              />

              <Legend />

              <Bar
                dataKey="present"
                name="Present"
                fill="#2563eb"
                maxBarSize={36}
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="absent"
                name="Absent"
                fill="#ef4444"
                maxBarSize={36}
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="onLeave"
                name="Leave"
                fill="#f59e0b"
                maxBarSize={36}
                radius={[5, 5, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </>

      ) : (

        <div className="grid justify-items-center content-center gap-3 min-h-60 text-center">

          <CalendarIllustration />

          <h3 className="font-bold text-lg text-slate-900">
            No attendance recorded yet.
          </h3>

          <Link
            className={linkStyle}
            to="/attendance"
          >
            Mark attendance →
          </Link>

        </div>

      )}

    </Panel>

  );
}

// ========================================
// DEPARTMENT DONUT CHART
// ========================================

function DepartmentOverview({ chart }) {

  const departments = chart.departments.filter(
    (department) => department.value > 0
  );

  const total = chart.totalEmployees;

  let end = 0;

  const stops = departments.map(
    (department, index) => {

      const start = end;

      end += (department.value * 100) / total;

      const color = colors[index % colors.length];

      return `${color} ${start}% ${end}%`;

    }
  );

  return (

    <Panel
      icon={Building2}
      title="Departments"
      iconColor="text-purple-600"
    >

      {/* Donut Chart */}

      <div className="grid place-items-center py-4">

        <div
          className="w-44 h-44 sm:w-48 sm:h-48 rounded-full p-7"
          style={{

            background:

              total && departments.length

                ? `conic-gradient(${stops.join(",")})`

                : "#e2e8f0",

          }}
        >

          <div className="w-full h-full rounded-full bg-white grid place-content-center text-center">

            <strong className="text-3xl font-bold text-slate-900">

              {total}

            </strong>

            <span className="text-sm text-slate-600 mt-1">

              {total === 1
                ? "Employee"
                : "Employees"}

            </span>

          </div>

        </div>

      </div>

      {/* Department Details */}

      <div className="max-h-36 overflow-auto">

        {departments.map(
          (department, index) => (

            <div
              key={
                department.departmentId ||
                department.name
              }
              className="td-row border-t border-slate-100 py-3"
            >

              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{
                  background:
                    colors[index % colors.length],
                }}
              />

              <span className="font-medium text-sm text-slate-700">

                {department.name}

              </span>

              <div className="ml-auto flex items-center gap-3">

                <strong className="text-slate-900">

                  {department.value}

                </strong>

                <span className="text-sm text-slate-500">

                  {Math.round(
                    (department.value / total) * 100
                  )}%

                </span>

              </div>

            </div>

          )
        )}

        {!departments.length && (

          <p className="text-center text-slate-500 py-4">
            No employees assigned.
          </p>

        )}

      </div>

    </Panel>

  );
}

// ========================================
// MAIN DASHBOARD
// ========================================

function Dashboard() {

  const { user } = useAuth();

  const directory = useOutletContext();

  const [open, setOpen] = useState(false);

  const role = user?.role?.toLowerCase();

  const isManagement =
    role === "admin" || role === "hr";

  // Dashboard API

  const query = useRead(
    isManagement ? "/dashboard" : null
  );

  const dashboard = query.data?.dashboard;

  const attendance = dashboard?.attendanceStats;

  // ======================================
  // AUTOMATIC GREETING
  // ======================================

  const hour = Number(

    new Date().toLocaleString("en-GB", {

      hour: "2-digit",

      hourCycle: "h23",

      timeZone: "Asia/Kolkata",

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
    "there";

  // ======================================
  // STATISTICS CARDS
  // ======================================

  const cards = [

    {

      title: "Total Employees",

      value:
        dashboard?.employeeStats.totalEmployees,

      icon: Users,

      color: "bg-blue-50 text-blue-600",

    },

    {

      title: "Present Today",

      value: attendance?.presentToday,

      icon: UserCheck,

      color: "bg-emerald-50 text-emerald-600",

    },

    {

      title: "Absent Today",

      value: attendance?.absentToday,

      icon: UserX,

      color: "bg-rose-50 text-rose-600",

    },

    {

      title: "On Leave",

      value: attendance?.onLeaveToday,

      icon: CalendarDays,

      color: "bg-orange-50 text-orange-600",

    },

  ];

  // ======================================
  // ADD EMPLOYEE
  // ======================================

  async function handleSave(fields) {

    await createEmployee(fields);

    directory.reload();

    query.reload();

    toast.success(
      "Employee added successfully"
    );

  }

  return (

    <div className="td-page">

      {/* Welcome Section */}

      <div className="td-row justify-between">

        <div>

          <h1 className="td-title">

            {greeting}, {firstName}!

          </h1>

          <p className="text-slate-600 mt-2 text-base">

            {isManagement

              ? "Here's your team overview for today."

              : "Welcome to your workspace."}

          </p>

        </div>

        {/* Management Actions */}

        {isManagement ? (

          <div className="td-row">

            <Download
              path="/reports/employees/export"
              name="TeamDesk_employees"
            >

              <span className="flex items-center gap-2">

                <DownloadIcon size={18} />

                Export Report

              </span>

            </Download>

            <button
              className="td-btn primary flex items-center gap-2 shadow-md shadow-blue-100"
              onClick={() => setOpen(true)}
            >

              <Plus size={20} />

              Add Employee

            </button>

            <button
              aria-label="Refresh dashboard"
              title="Refresh Dashboard"
              className="td-btn"
              onClick={query.reload}
            >

              <RefreshCw
                size={18}
                className={
                  query.loading
                    ? "animate-spin"
                    : ""
                }
              />

            </button>

          </div>

        ) : (

          <div className="td-row">

            <Link
              className="td-btn primary"
              to="/attendance"
            >
              My Attendance
            </Link>

            <Link
              className="td-btn"
              to="/leave"
            >
              My Leave
            </Link>

            <Link
              className="td-btn"
              to="/settings"
            >
              Settings
            </Link>

          </div>

        )}

      </div>

      {/* Loading and Errors */}

      <Notice query={query} />

      {dashboard && (

        <>

          {/* Statistics Cards */}

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-5">

            {cards.map((card) => {

              const Icon = card.icon;

              return (

                <div
                  key={card.title}
                  className="td-box flex flex-wrap-reverse justify-between gap-2 items-center hover:shadow-md hover:-translate-y-1 transition-all duration-300"
                >

                  <div>

                    <p className="text-sm font-medium text-slate-600 mb-2">

                      {card.title}

                    </p>

                    <strong className="text-3xl font-bold text-slate-900">

                      {card.value ?? "—"}

                    </strong>

                  </div>

                  <div
                    className={`p-2 sm:p-3 rounded-2xl ${card.color}`}
                  >

                    <Icon size={26} />

                  </div>

                </div>

              );

            })}

          </div>

          {/* Charts Section */}

          <div className="grid gap-5 md:grid-cols-[1.55fr_1fr]">

            <AttendanceOverview
              rows={dashboard.attendanceChart}
            />

            <DepartmentOverview
              chart={dashboard.departmentChart}
            />

          </div>

          {/* Bottom Section */}

          <div className="grid gap-5 xl:grid-cols-3">

            {/* Recent Employees */}

            <Panel

              icon={Users}

              title="Recent Employees"

              iconColor="text-blue-600"

              action={

                <Link
                  className={linkStyle}
                  to="/employees"
                >
                  View all
                </Link>

              }

            >

              {dashboard.recentEmployees
                .slice(0, 3)
                .map((employee) => (

                  <Link
                    key={employee.employeeId}
                    to={`/employees/${employee.employeeId}`}
                    className="flex gap-3 items-center py-3 rounded-xl hover:bg-slate-50 transition-colors"
                  >

                    <div className="grid w-12 h-12 shrink-0 place-items-center rounded-full bg-blue-100 text-blue-700 font-bold">

                      {employee.name
                        .split(" ")
                        .slice(0, 2)
                        .map((word) => word[0])
                        .join("")
                        .toUpperCase()}

                    </div>

                    <div className="min-w-0">

                      <h3 className="font-semibold text-slate-900">

                        {employee.name}

                      </h3>

                      <p className="text-sm text-slate-500 mt-1">

                        {employee.designation}

                      </p>

                      <p className="text-xs text-blue-700 mt-1">

                        {employee.employeeId}
                        {" · "}
                        {employee.department}

                      </p>

                    </div>

                  </Link>

                ))}

              {!dashboard.recentEmployees.length && (

                <p className="text-slate-500 text-sm py-5">

                  No employees yet.

                </p>

              )}

            </Panel>

            {/* Recent Activity */}

            <Panel
              icon={Building2}
              title="Recent Activity"
              iconColor="text-purple-600"
            >

              {dashboard.recentActivities
                .slice(0, 3)
                .map((activity) => (

                  <div
                    key={activity.id}
                    className="py-3 pl-4 border-l-2 border-violet-200 relative"
                  >

                    <div className="absolute -left-1.5 top-5 w-3 h-3 bg-violet-500 rounded-full border-2 border-white" />

                    <h3 className="font-semibold text-slate-900">

                      {activity.title}

                    </h3>

                    <p className="text-sm text-slate-600 mt-1">

                      {activity.message}

                    </p>

                    <p className="text-xs text-slate-500 mt-2">

                      {new Date(
                        activity.timestamp
                      ).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "Asia/Kolkata",
                        }
                      )}

                    </p>

                  </div>

                ))}

              {!dashboard.recentActivities.length && (

                <p className="text-slate-500 text-sm py-5">
                  No recent activity.
                </p>

              )}

            </Panel>

            {/* Leave Requests */}

            <Panel
              icon={CircleCheck}
              title="Leave Requests"
              iconColor="text-emerald-600"
            >

              <div className="grid justify-items-center gap-3 text-center py-3">

                {dashboard.leaveStats.pendingLeaves > 0 ? (

                  <>

                    <div className="bg-orange-50 text-orange-700 font-bold rounded-xl px-5 py-3">

                      {dashboard.leaveStats.pendingLeaves}

                      {" "}Pending Requests

                    </div>

                    {dashboard.pendingLeaves
                      .slice(0, 3)
                      .map((leave) => (

                        <div
                          key={leave._id}
                          className="w-full p-3 rounded-xl bg-slate-50"
                        >

                          <p className="font-semibold">

                            {leave.employee?.name ||
                              leave.employeeId}

                          </p>

                          <p className="text-sm text-slate-500">

                            {leave.leaveType}

                          </p>

                        </div>

                      ))}

                  </>

                ) : (

                  <>

                    <div className="p-4 bg-emerald-50 rounded-full">

                      <CircleCheck
                        size={32}
                        className="text-emerald-600"
                      />

                    </div>

                    <h3 className="font-semibold text-slate-900">

                      No pending requests.

                    </h3>

                  </>

                )}

                <Link
                  to="/leave"
                  className={linkStyle}
                >
                  View leaves →
                </Link>

              </div>

            </Panel>

          </div>

        </>

      )}

      {/* Add Employee Modal */}

      {isManagement && open && (

        <EmployeeFormModal

          employee={null}

          employees={directory.rows}

          onSave={handleSave}

          onClose={() => setOpen(false)}

        />

      )}

    </div>

  );

}

export default Dashboard;