// Annual Leave Policy

export const leavePolicy = {

  "Casual Leave": 12,

  "Sick Leave": 10,

  "Earned Leave": 18,

};

// Calculate Total Leave Days

export function calculateLeaveDays(startDate, endDate) {

  if (!startDate || !endDate) {

    return 0;

  }

  const start = Date.parse(startDate);

  const end = Date.parse(endDate);

  if (!Number.isFinite(start) || !Number.isFinite(end)) {

    return 0;

  }

  if (end < start) {

    return 0;

  }

  const difference = end - start;

  const totalDays = difference / (1000 * 60 * 60 * 24);

  return Math.floor(totalDays) + 1;

}

// Format Leave Date

export function formatLeaveDate(date) {

  if (!date) return "--";

  return new Date(date).toLocaleDateString("en-IN", {

    day: "2-digit",

    month: "short",

    year: "numeric",

    timeZone: "UTC",

  });

}

// Employee Leave Balance

export function getLeaveBalance(
  leaves,
  employeeId,
  leaveType,
  year
) {

  const employeeLeaves = leaves.filter(

    (leave) =>

      leave.employeeId === employeeId &&

      leave.leaveType === leaveType &&

      leave.startDate.slice(0, 4) === String(year)

  );

  const approvedDays = employeeLeaves

    .filter((leave) => leave.status === "Approved")

    .reduce((total, leave) => total + leave.days, 0);

  const pendingDays = employeeLeaves

    .filter((leave) => leave.status === "Pending")

    .reduce((total, leave) => total + leave.days, 0);

  const total = leavePolicy[leaveType];

  return {

    total,

    approvedDays,

    pendingDays,

    available: Math.max(
      0,
      total - approvedDays - pendingDays
    ),

  };

}

// Initial Leave Records

const leaveData = [];

export default leaveData;