// Format Indian Currency

export function formatCurrency(amount) {

  return new Intl.NumberFormat("en-IN", {

    style: "currency",

    currency: "INR",

    maximumFractionDigits: 0,

  }).format(amount);

}

// Salary Calculation

export function calculateSalary(salary) {

  const grossSalary = Number(salary);

  // Basic Salary

  const basicSalary = Math.round(
    grossSalary * 0.5
  );

  // House Rent Allowance

  const hra = Math.round(
    basicSalary * 0.4
  );

  // Other Allowances

  const otherAllowances =
    grossSalary - basicSalary - hra;

  // PF Deduction

  const pf = Math.round(
    basicSalary * 0.12
  );

  // Demo Other Deductions

  const otherDeductions = Math.min(
    200,
    Math.max(0, grossSalary - pf)
  );

  // Total Deduction

  const totalDeductions = pf + otherDeductions;

  // Net Salary

  const netSalary = grossSalary - totalDeductions;

  return {

    basicSalary,

    hra,

    otherAllowances,

    grossSalary,

    pf,

    otherDeductions,

    totalDeductions,

    netSalary,

  };

}

// Current Month

export function getCurrentMonth() {

  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  return `${year}-${month}`;

}

// Format Month

export function formatMonth(month) {

  return new Date(
    month + "-01T12:00:00"
  ).toLocaleDateString("en-IN", {

    month: "long",

    year: "numeric",

  });

}

// Format Payment Date

export function formatPaymentDate(date) {

  if (!date) return "--";

  return new Date(date).toLocaleDateString("en-IN", {

    day: "2-digit",

    month: "short",

    year: "numeric",

  });

}