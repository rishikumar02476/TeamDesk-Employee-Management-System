import { useState } from "react";

import { useAuth } from "../context/AuthContext";

import {
  useRead,
  Notice,
  Pager,
  Download,
  money,
  monthNow,
} from "../components/Workspace";

// ========================================
// REPORT CONFIGURATION
// ========================================

const reportTypes = {

  employees: [

    "Employees",

    "employeeId name department designation joiningDate status",

    [
      "Active",
      "Inactive",
      "On Leave",
      "Resigned",
      "Terminated",
    ],

  ],

  attendance: [

    "Attendance",

    "employeeId employee.name date checkIn checkOut workingHours status",

    [
      "Present",
      "Absent",
      "Checked In",
      "Half Day",
      "Short Hours",
      "On Leave",
    ],

  ],

  leaves: [

    "Leaves",

    "employeeId employee.name leaveType startDate endDate daysInRange status",

    [
      "Pending",
      "Approved",
      "Rejected",
      "Cancelled",
    ],

  ],

  departments: [

    "Departments",

    "departmentId name totalEmployees activeEmployees remoteEmployees status",

    [
      "Active",
      "Inactive",
    ],

  ],

  payroll: [

    "Payroll",

    "employeeId employeeName month grossSalary totalDeductions netSalary paymentStatus",

    [
      "Paid",
      "Unpaid",
    ],

  ],

};

// ========================================
// FORMAT LABELS
// ========================================

function formatLabel(key) {

  const text = key
    .replace("employee.", "")
    .replace(
      /[A-Z]/g,
      (character) =>
        " " + character.toLowerCase()
    );

  return (
    text[0].toUpperCase() +
    text.slice(1)
  );

}

// ========================================
// FORMAT VALUES
// ========================================

function formatValue(row, key) {

  const value = key
    .split(".")
    .reduce(
      (object, field) => object?.[field],
      row
    );

  if (value == null || value === "") {
    return "—";
  }

  if (
    /Salary|Amount|Deductions|ProvidentFund/.test(
      key
    )
  ) {
    return money(value);
  }

  return String(value).split(
    /T(?=\d\d:)/
  )[0];

}

// ========================================
// REPORTS MAIN PAGE
// ========================================

function Reports() {

  const { user } = useAuth();

  const isAdmin =
    user?.role?.toLowerCase() === "admin";

  const [type, setType] =
    useState("employees");

  return (

    <section className="td-page">

      {/* Header */}

      <div>

        <h1 className="td-title">
          Reports & Analytics
        </h1>

        <p className="text-slate-500 mt-2">
          View detailed organizational reports
          and download Excel files.
        </p>

      </div>

      {/* Report Tabs */}

      <div className="td-row">

        {Object.entries(reportTypes).map(
          ([key, [title]]) => (

            (isAdmin || key !== "payroll") && (

              <button
                key={key}
                className={`td-btn ${
                  type === key ? "primary" : ""
                }`}
                onClick={() => setType(key)}
              >

                {title}

              </button>

            )

          )
        )}

      </div>

      {/* Selected Report */}

      <ReportContent
        key={type}
        type={type}
      />

    </section>

  );

}

// ========================================
// REPORT CONTENT
// ========================================

function ReportContent({ type }) {

  const [
    title,
    fields,
    statuses,
  ] = reportTypes[type];

  const [page, setPage] = useState(1);

  const [filters, setFilters] = useState(

    type === "attendance" ||
    type === "payroll"

      ? { month: monthNow() }

      : {}

  );

  const path = `/reports/${type}`;

  const query = useRead(path, {

    ...filters,

    page,

    limit: 10,

  });

  const data = query.data;

  const records = data?.[
    type === "payroll"
      ? "payrolls"
      : type
  ];

  // Filter Handler

  function field(key) {

    return {

      value: filters[key] || "",

      onChange: (event) => {

        setFilters({

          ...filters,

          [key]:
            event.target.value || undefined,

        });

        setPage(1);

      },

    };

  }

  // Reset Filters

  function resetFilters() {

    setFilters(

      type === "attendance" ||
      type === "payroll"

        ? { month: monthNow() }

        : {}

    );

    setPage(1);

  }

  return (

    <>

      {/* Filter Section */}

      <div className="td-box space-y-5">

        <h2 className="td-head">
          Filter Reports
        </h2>

        <div className="td-row">

          {/* Search */}

          <input
            className="td-field"
            aria-label="Search report"
            placeholder="Search records"
            maxLength={100}
            {...field("search")}
          />

          {type !== "departments" && (

            <>

              {/* Department */}

              <input
                className="td-field"
                aria-label="Department"
                placeholder="Exact department name"
                maxLength={100}
                {...field("department")}
              />

              {/* Month */}

              <label className="text-sm text-slate-600">

                {type === "employees"
                  ? "Joining Month"
                  : "Month"}

                {" "}

                <input
                  type="month"
                  className="td-field"
                  {...field("month")}
                />

              </label>

            </>

          )}

          {/* Status */}

          <select
            className="td-field"
            aria-label="Report status"
            {...field(
              type === "payroll"
                ? "paymentStatus"
                : "status"
            )}
          >

            <option value="">
              All Statuses
            </option>

            {statuses.map((status) => (

              <option key={status}>
                {status}
              </option>

            ))}

          </select>

          <button
            className="td-btn"
            onClick={resetFilters}
          >
            Reset Filters
          </button>

        </div>

        {type === "attendance" &&
          !filters.month && (

          <p className="text-sm text-slate-500">

            Showing this month through today.

          </p>

        )}

        {/* API Status */}

        <Notice query={query} />

        {data && (

          <>

            {/* Export Section */}

            <div className="td-row justify-between">

              <div>

                <h2 className="font-bold text-xl">

                  {title} Report

                </h2>

                <p className="text-slate-500 mt-1">

                  {data.pagination.totalRecords}
                  {" "}records found

                </p>

              </div>

              {records?.length > 0 && (

                <Download
                  path={`${path}/export`}
                  params={filters}
                  name={`TeamDesk_${type}`}
                >
                  Export Excel
                </Download>

              )}

            </div>

            {/* Summary Cards */}

            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">

              {Object.keys(data.summary).map(
                (key) => (

                  <div
                    key={key}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-4 min-w-0"
                  >

                    <p className="text-sm text-slate-500">

                      {formatLabel(key)}

                    </p>

                    <h3 className="font-bold text-lg mt-2">

                      {formatValue(
                        data.summary,
                        key
                      )}

                    </h3>

                  </div>

                )
              )}

            </div>

          </>

        )}

      </div>

      {/* Empty State */}

      {records?.length === 0 && (

        <div className="td-box text-center py-12">

          <h3 className="text-lg font-semibold">
            No records found
          </h3>

          <p className="text-slate-500 mt-2">
            Try changing your filters.
          </p>

        </div>

      )}

      {/* Responsive Report Cards */}

      <div className="grid gap-4 md:grid-cols-2">

        {records?.map((record, index) => (

          <dl
            key={record._id || index}
            className="td-box"
          >

            {fields.split(" ").map((key) => (

              <div
                key={key}
                className="td-row justify-between border-b border-slate-100 py-3"
              >

                <dt className="text-slate-500 text-sm">

                  {formatLabel(key)}

                </dt>

                <dd className="font-semibold text-slate-900">

                  {formatValue(record, key)}

                </dd>

              </div>

            ))}

          </dl>

        ))}

      </div>

      {/* Pagination */}

      <Pager
        info={data?.pagination}
        onPage={setPage}
      />

    </>

  );

}

export default Reports;