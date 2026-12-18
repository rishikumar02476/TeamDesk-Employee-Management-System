import { useState } from "react";

import { useOutletContext } from "react-router-dom";

import toast from "react-hot-toast";

import api from "../config/api";

import {
  useRead,
  Notice,
  Stats,
  Pager,
  Download,
  money,
  monthNow,
} from "../components/Workspace";

// ========================================
// SALARY BREAKDOWN
// ========================================

function Breakdown({ row }) {

  const amounts = {

    "Monthly Salary": row.monthlySalary,

    "Joining Deduction": row.joiningDeduction,

    "Unpaid Leave Deduction":
      row.unpaidLeaveDeduction,

    "Basic Salary": row.basicSalary,

    "House Rent Allowance": row.hra,

    "Other Allowances": row.otherAllowances,

    "Gross Salary": row.grossSalary,

    "Provident Fund": row.providentFund,

    "Other Deductions": row.otherDeductions,

    "Total Deductions": row.totalDeductions,

  };

  return (

    <div className="my-5 rounded-2xl border border-slate-200 overflow-hidden">

      {/* Company Header */}

      <div className="bg-linear-to-r from-slate-900 to-blue-700 text-white p-5">

        <h2 className="font-bold text-lg">
          VividNex Innovations Private Limited
        </h2>

        <p className="text-sm text-blue-100 mt-1">
          TeamDesk · Training Payroll
        </p>

      </div>

      {/* Employee Details */}

      <div className="p-5 bg-slate-50">

        <h3 className="font-semibold text-lg">
          {row.employeeName}
        </h3>

        <p className="text-sm text-slate-600">

          {row.employeeId}
          {" · "}
          {row.month}

        </p>

        <p className="text-sm text-slate-600 mt-2">

          Payable Days {row.payableDays}

          {" · "}

          Unpaid Leave Days {row.unpaidLeaveDays}

        </p>

      </div>

      {/* Salary Information */}

      <div className="p-5">

        {Object.entries(amounts).map(
          ([label, amount]) => (

            <div
              key={label}
              className="td-row justify-between py-3 border-b border-slate-100"
            >

              <span className="text-sm text-slate-600">

                {label}

              </span>

              <strong className="text-slate-900">

                {money(amount)}

              </strong>

            </div>

          )
        )}

      </div>

      {/* Net Salary */}

      <div className="bg-blue-700 p-5 text-white">

        <p className="font-medium">
          Net Salary
        </p>

        <h2 className="text-3xl font-bold mt-2">

          {money(row.netSalary)}

        </h2>

        <p className="text-sm text-blue-100 mt-2">
          Monthly salary after demo deductions
        </p>

      </div>

    </div>

  );
}

// ========================================
// PAYROLL PAGE
// ========================================

function Payroll() {

  const directory = useOutletContext();

  const [month, setMonth] = useState(monthNow);

  const [employeeId, setEmployeeId] =
    useState("");

  const [page, setPage] = useState(1);

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");

  const [busy, setBusy] = useState(false);

  const [method, setMethod] =
    useState("Bank Transfer");

  // Payroll List API

  const list = useRead("/payroll", {

    month,

    page,

    limit: 10,

    search,

    paymentStatus: status || undefined,

  });

  // Payroll Statistics API

  const statistics = useRead(
    "/payroll/stats",
    { month }
  );

  // Salary Preview API

  const preview = useRead(

    employeeId
      ? `/payroll/preview/${employeeId}`
      : null,

    { month }

  );

  const stats = statistics.data?.stats;

  const salary = preview.data;

  // ======================================
  // PAYROLL ACTIONS
  // ======================================

  async function handleAction(action, row) {

    if (busy) return;

    if (action === "pay") {

      const confirmed = window.confirm(

        `Mark ${row.employeeName} (${row.employeeId}) ` +
        `as paid for ${month}?\n\n` +
        `Amount: ${money(row.netSalary)}\n` +
        `Method: ${method}\n\n` +
        "Training record only. No real money will be transferred."

      );

      if (!confirmed) return;

    }

    setBusy(true);

    try {

      let response;

      if (action === "generate") {

        response = await api.post(
          "/payroll/generate",
          {
            employeeId,
            month,
          }
        );

      } else if (action === "pay") {

        response = await api.patch(
          `/payroll/${row._id}/pay`,
          {
            paymentMethod: method,
          }
        );

      } else if (action === "recalculate") {

        response = await api.patch(
          `/payroll/${row._id}/recalculate`,
          {}
        );

      } else {

        throw new Error("Invalid payroll action");

      }

      toast.success(
        response.data.message ||
        "Payroll updated successfully"
      );

      if (action === "generate") {

        setSearch("");

        setStatus("");

        setPage(1);

      }

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Payroll operation failed"
      );

    } finally {

      setBusy(false);

      list.reload();

      statistics.reload();

      preview.reload();

    }

  }

  return (

    <section className="td-page">

      {/* Header */}

      <div className="td-row justify-between">

        <div>

          <h1 className="td-title">
            Payroll Management
          </h1>

          <p className="text-slate-500 mt-2">
            Manage monthly employee salaries.
          </p>

        </div>

        <input
          type="month"
          aria-label="Payroll month"
          className="td-field"
          max={monthNow()}
          value={month}
          disabled={busy}
          onChange={(event) => {

            const value = event.target.value;

            if (value && value <= monthNow()) {

              setMonth(value);

              setPage(1);

            }

          }}
        />

      </div>

      {/* Training Notice */}

      <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-4 text-sm">

        VividNex training payroll. No real bank
        transactions are performed.

      </div>

      {/* Statistics */}

      <Notice query={statistics} />

      {stats && (

        <Stats
          items={{

            "Paid Employees":
              stats.paidEmployees,

            "Unpaid Employees":
              stats.unpaidEmployees,

            "Paid Amount":
              money(stats.totalPaidAmount),

            "Pending Amount":
              money(stats.totalPendingAmount),

          }}
        />

      )}

      {/* Salary Preview */}

      <div className="td-box">

        <h2 className="td-head">
          Generate Salary
        </h2>

        <p className="text-slate-500 text-sm mb-4">
          Select an employee to preview salary.
        </p>

        <Notice query={directory} />

        <select
          className="td-field"
          aria-label="Employee"
          value={employeeId}
          disabled={busy || directory.loading}
          onChange={(event) =>
            setEmployeeId(event.target.value)
          }
        >

          <option value="">
            Choose Employee
          </option>

          {directory.rows.map((employee) => (

            <option
              key={employee.employeeId}
              value={employee.employeeId}
            >

              {employee.name}
              {" · "}
              {employee.employeeId}

            </option>

          ))}

        </select>

        <Notice query={preview} />

        {salary && (

          <>

            <Breakdown
              row={salary.salaryDetails}
            />

            {salary.alreadyGenerated ? (

              <div className="bg-blue-50 p-4 rounded-xl text-blue-800">

                Payroll already generated.

                {" "}

                Status {salary.paymentStatus}.

                {" "}

                Saved salary details are available below.

              </div>

            ) : (

              <button
                className="td-btn primary"
                disabled={busy}
                onClick={() =>
                  handleAction("generate")
                }
              >

                {busy
                  ? "Processing..."
                  : "Generate Payroll"}

              </button>

            )}

          </>

        )}

      </div>

      {/* Payroll Filters */}

      <div className="td-box">

        <h2 className="td-head">
          Payroll Records
        </h2>

        <div className="td-row">

          <input
            className="td-field"
            aria-label="Search payroll"
            placeholder="Search name or ID"
            maxLength={100}
            value={search}
            onChange={(event) => {

              setSearch(event.target.value);

              setPage(1);

            }}
          />

          <select
            className="td-field"
            aria-label="Payment status"
            value={status}
            onChange={(event) => {

              setStatus(event.target.value);

              setPage(1);

            }}
          >

            <option value="">
              All Statuses
            </option>

            <option>Paid</option>

            <option>Unpaid</option>

          </select>

          <select
            className="td-field"
            aria-label="Demo payment method"
            value={method}
            disabled={busy}
            onChange={(event) =>
              setMethod(event.target.value)
            }
          >

            <option>Bank Transfer</option>

            <option>Cash</option>

            <option>UPI</option>

            <option>Cheque</option>

          </select>

        </div>

      </div>

      {/* Records */}

      <Notice query={list} />

      {list.data?.payrolls.length === 0 && (

        <div className="td-box text-center py-10">

          <h3 className="font-semibold text-lg">
            No payroll records found
          </h3>

          <p className="text-slate-500 mt-2">
            Generate salary or change your filters.
          </p>

        </div>

      )}

      {list.data?.payrolls.map((record) => (

        <article
          key={record._id}
          className="td-box"
        >

          <div className="td-row justify-between">

            <div>

              <h3 className="font-bold text-lg">

                {record.employeeName}

              </h3>

              <p className="text-sm text-slate-500">

                {record.employeeId}
                {" · "}
                {record.department}

              </p>

            </div>

            <div>

              <p className="font-bold text-xl">

                {money(record.netSalary)}

              </p>

              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold mt-2 ${
                  record.paymentStatus === "Paid"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-orange-50 text-orange-700"
                }`}
              >

                {record.paymentStatus}

              </span>

            </div>

          </div>

          {/* Saved Salary Breakdown */}

          <details className="my-5">

            <summary className="cursor-pointer text-blue-700 font-medium">

              View Salary Breakdown

            </summary>

            <Breakdown row={record} />

          </details>

          {/* Payroll Actions */}

          {record.paymentStatus === "Paid" ? (

            <Download
              path={`/payroll/${record._id}/payslip`}
              name={`VividNex_${record.employeeId}_${month}`}
              type="pdf"
            >

              Download Payslip PDF

            </Download>

          ) : (

            <div className="td-row">

              <button
                className="td-btn"
                disabled={busy}
                onClick={() =>
                  handleAction("recalculate", record)
                }
              >
                Recalculate
              </button>

              <button
                className="td-btn primary"
                disabled={
                  busy || record.netSalary <= 0
                }
                onClick={() =>
                  handleAction("pay", record)
                }
              >
                Mark Paid
              </button>

            </div>

          )}

        </article>

      ))}

      {/* Pagination */}

      <Pager
        info={list.data?.pagination}
        onPage={setPage}
      />

    </section>

  );
}

export default Payroll;