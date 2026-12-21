export function formatCurrency(amount) {

  return new Intl.NumberFormat("en-IN", {

    style: "currency",

    currency: "INR",

    maximumFractionDigits: 0,

  }).format(amount);

}

export function calculateSalary(salary) {

  const grossSalary = Number(salary);

  const basicSalary = Math.round(
    grossSalary * 0.5
  );

  const hra = Math.round(
    basicSalary * 0.4
  );

  const otherAllowances =
    grossSalary - basicSalary - hra;

  const pf = Math.round(
    basicSalary * 0.12
  );

  const otherDeductions = Math.min(
    200,
    Math.max(0, grossSalary - pf)
  );

  const totalDeductions = pf + otherDeductions;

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

export function getCurrentMonth() {

  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  return `${year}-${month}`;

}

export function formatMonth(month) {

  return new Date(
    month + "-01T12:00:00"
  ).toLocaleDateString("en-IN", {

    month: "long",

    year: "numeric",

  });

}

export function formatPaymentDate(date) {

  if (!date) return "--";

  return new Date(date).toLocaleDateString("en-IN", {

    day: "2-digit",

    month: "short",

    year: "numeric",

  });

}