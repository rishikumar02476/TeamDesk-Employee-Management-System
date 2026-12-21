const {
  getIndianDate,
} = require("./attendanceUtils");

const PAYROLL_POLICY = {

  BASIC_PERCENTAGE: 50,

  HRA_PERCENTAGE: 20,

  PF_PERCENTAGE: 12,

  OTHER_DEDUCTIONS: 200,
};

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

  if (joining > endDate) {
    return 0;
  }

  if (joining <= startDate) {
    return calendarDays;
  }

  const joiningDay = Number(
    joining.slice(8, 10)
  );

  return calendarDays - joiningDay + 1;
};

const calculateSalary = ({

  monthlySalary,

  calendarDays,

  eligibleDays,

  unpaidLeaveDays = 0,

}) => {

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

  const payableDays =
    eligibleDays - unpaidLeaveDays;

  const eligibleSalary = Math.round(
    (monthlySalary * eligibleDays) /
      calendarDays
  );

  const joiningDeduction =
    monthlySalary - eligibleSalary;

  const unpaidLeaveDeduction = Math.round(
    (monthlySalary * unpaidLeaveDays) /
      calendarDays
  );

  const grossSalary = Math.max(
    0,
    eligibleSalary - unpaidLeaveDeduction
  );

  const basicSalary = Math.round(
    (grossSalary *
      PAYROLL_POLICY.BASIC_PERCENTAGE) /
      100
  );

  const hra = Math.round(
    (grossSalary *
      PAYROLL_POLICY.HRA_PERCENTAGE) /
      100
  );

  const otherAllowances =
    grossSalary - basicSalary - hra;

  const providentFund = Math.round(
    (basicSalary *
      PAYROLL_POLICY.PF_PERCENTAGE) /
      100
  );

  const otherDeductions = Math.min(

    PAYROLL_POLICY.OTHER_DEDUCTIONS,

    grossSalary - providentFund
  );

  const totalDeductions =
    providentFund + otherDeductions;

  const netSalary = Math.max(
    0,
    grossSalary - totalDeductions
  );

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

module.exports = {

  PAYROLL_POLICY,

  isValidPayrollMonth,

  getMonthDetails,

  calculateEligibleDays,

  calculateSalary,

  formatCurrency,
};