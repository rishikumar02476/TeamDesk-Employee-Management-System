// ========================================
// LEAVE POLICY
// ========================================

const LEAVE_POLICY = {

  "Casual Leave": 12,

  "Sick Leave": 10,

  "Earned Leave": 15,

  "Unpaid Leave": null,
};

// ========================================
// VALIDATE DATE
// ========================================

const isValidDate = (value) => {

  if (
    typeof value !== "string" ||
    !/^20\d{2}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(value);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

// ========================================
// CHECK WEEKEND
// ========================================

const isWeekend = (date) => {

  const day = new Date(date).getUTCDay();

  return day === 0 || day === 6;
};

// ========================================
// CALCULATE LEAVE DATES
// ========================================

const calculateLeaveDates = (
  startDate,
  endDate
) => {

  const dates = [];

  const currentDate = new Date(startDate);

  const lastDate = new Date(endDate);

  while (currentDate <= lastDate) {

    const dateString = currentDate
      .toISOString()
      .slice(0, 10);

    // Exclude Saturday and Sunday

    if (!isWeekend(dateString)) {

      dates.push(dateString);
    }

    currentDate.setUTCDate(
      currentDate.getUTCDate() + 1
    );
  }

  return dates;
};

// ========================================
// CALCULATE LEAVE BALANCE
// ========================================

const calculateLeaveBalance = (
  leaveType,
  approvedDays,
  pendingDays
) => {

  const totalAllowed = LEAVE_POLICY[leaveType];

  // Unlimited unpaid leave

  if (totalAllowed === null) {

    return {

      totalAllowed: null,

      approvedDays,

      pendingDays,

      remainingDays: null,

      availableToApply: null,
    };
  }

  return {

    totalAllowed,

    approvedDays,

    pendingDays,

    remainingDays: Math.max(
      totalAllowed - approvedDays,
      0
    ),

    availableToApply: Math.max(
      totalAllowed -
        approvedDays -
        pendingDays,
      0
    ),
  };
};

// ========================================
// EXPORT FUNCTIONS
// ========================================

module.exports = {

  LEAVE_POLICY,

  isValidDate,

  isWeekend,

  calculateLeaveDates,

  calculateLeaveBalance,
};