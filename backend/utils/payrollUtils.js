const {
  getIndianDate,
} = require("./attendanceUtils");

// ========================================
// DEMO PAYROLL POLICY
// ========================================

const PAYROLL_POLICY = {

  BASIC_PERCENTAGE: 50,

  HRA_PERCENTAGE: 20,

  PF_PERCENTAGE: 12,

  OTHER_DEDUCTIONS: 200,
};

// ========================================
// VALIDATE PAYROLL MONTH
// ========================================

const isValidPayrollMonth = (month) => {

  if (
    typeof month !== "string" ||
    !/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)
  ) {
    return false;
  }

  const currentMonth = getIndianDate().slice(
    0,
    7
  );

  return month <= currentMonth;
};

// ========================================
// GET MONTH DETAILS
// ========================================

const getMonthDetails = (month) => {

  const [year, monthNumber] =
    month.split("-").map(Number);

  const calendarDays = new Date(
    Date.UTC(year, monthNumber, 0)
  ).getUTCDate();

  const startDate = `${month}-01`;

  const endDate =
    `${month}-${String(calendarDays).padStart(2, "0")}`;

  return {

    year,

    monthNumber,

    calendarDays,

    startDate,

    endDate,
  };
};

// ========================================
// CALCULATE ELIGIBLE DAYS
// ========================================

const calculateEligibleDays = (
  joiningDate,
  month
) => {

  const {
    calendarDays,
    startDate,
    endDate,
  } = getMonthDetails(month);

  const joining = getIndianDate(
    new Date(joiningDate)
  );

  // Employee joined after selected month

  if (joining > endDate) {
    return 0;
  }

  // Employee joined before selected month

  if (joining <= startDate) {
    return calendarDays;
  }

  // Employee joined during selected month

  const joiningDay = Number(
    joining.slice(8, 10)
  );

  return calendarDays - joiningDay + 1;
};

// ========================================
// CALCULATE SALARY
// ========================================

const calculateSalary = ({

  monthlySalary,

  calendarDays,

  eligibleDays,

  unpaidLeaveDays = 0,

}) => {

  // Input validation

  if (
    !Number.isSafeInteger(monthlySalary) ||
    monthlySalary < 0
  ) {
    throw new Error("Invalid monthly salary");
  }

  if (
    !Number.isInteger(calendarDays) ||
    calendarDays < 28 ||
    calendarDays > 31
  ) {
    throw new Error("Invalid calendar days");
  }

  if (
    !Number.isInteger(eligibleDays) ||
    eligibleDays < 0 ||
    eligibleDays > calendarDays
  ) {
    throw new Error("Invalid eligible days");
  }

  if (
    !Number.isInteger(unpaidLeaveDays) ||
    unpaidLeaveDays < 0 ||
    unpaidLeaveDays > eligibleDays
  ) {
    throw new Error("Invalid unpaid leave days");
  }

  // Payable days

  const payableDays =
    eligibleDays - unpaidLeaveDays;

  // Salary based on joining date

  const eligibleSalary = Math.round(
    (monthlySalary * eligibleDays) /
      calendarDays
  );

  // Joining adjustment

  const joiningDeduction =
    monthlySalary - eligibleSalary;

  // Unpaid leave deduction

  const unpaidLeaveDeduction = Math.round(
    (monthlySalary * unpaidLeaveDays) /
      calendarDays
  );

  // Adjusted gross salary

  const grossSalary = Math.max(
    0,
    eligibleSalary - unpaidLeaveDeduction
  );

  // Basic salary

  const basicSalary = Math.round(
    (grossSalary *
      PAYROLL_POLICY.BASIC_PERCENTAGE) /
      100
  );

  // House Rent Allowance

  const hra = Math.round(
    (grossSalary *
      PAYROLL_POLICY.HRA_PERCENTAGE) /
      100
  );

  // Other allowances

  const otherAllowances =
    grossSalary - basicSalary - hra;

  // Provident fund

  const providentFund = Math.round(
    (basicSalary *
      PAYROLL_POLICY.PF_PERCENTAGE) /
      100
  );

  // Other deductions

  const otherDeductions = Math.min(

    PAYROLL_POLICY.OTHER_DEDUCTIONS,

    grossSalary - providentFund
  );

  // Total deductions

  const totalDeductions =
    providentFund + otherDeductions;

  // Net salary

  const netSalary = Math.max(
    0,
    grossSalary - totalDeductions
  );

  // Return complete salary breakdown

  return {

    monthlySalary,

    calendarDays,

    eligibleDays,

    payableDays,

    unpaidLeaveDays,

    joiningDeduction,

    unpaidLeaveDeduction,

    basicSalary,

    hra,

    otherAllowances,

    grossSalary,

    providentFund,

    otherDeductions,

    totalDeductions,

    netSalary,
  };
};

// ========================================
// FORMAT INDIAN CURRENCY
// ========================================

const formatCurrency = (amount) => {

  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",

      currency: "INR",

      maximumFractionDigits: 0,

      minimumFractionDigits: 0,
    }
  ).format(amount);
};

// ========================================
// EXPORT FUNCTIONS
// ========================================

module.exports = {

  PAYROLL_POLICY,

  isValidPayrollMonth,

  getMonthDetails,

  calculateEligibleDays,

  calculateSalary,

  formatCurrency,
};