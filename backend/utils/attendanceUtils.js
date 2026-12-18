

const ATTENDANCE_RULES = {

  TIMEZONE: "Asia/Kolkata",

  OFFICE_START_HOUR: 9,

  OFFICE_START_MINUTE: 30,

  GRACE_MINUTES: 15,

  FULL_DAY_MINUTES: 480,

  HALF_DAY_MINUTES: 240,

  MAX_SHIFT_MINUTES: 1440,
};

// ========================================
// GET INDIAN DATE AND TIME PARTS
// ========================================

const getIndianDateTime = (date = new Date()) => {

  const formatter = new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: ATTENDANCE_RULES.TIMEZONE,

      year: "numeric",

      month: "2-digit",

      day: "2-digit",

      hour: "2-digit",

      minute: "2-digit",

      second: "2-digit",

      hourCycle: "h23",
    }
  );

  const parts = formatter.formatToParts(date);

  const values = {};

  for (const part of parts) {

    if (part.type !== "literal") {

      values[part.type] = part.value;
    }
  }

  return values;
};

// ========================================
// GET TODAY DATE IN INDIA
// ========================================

const getIndianDate = (date = new Date()) => {

  const parts = getIndianDateTime(date);

  return (
    parts.year +
    "-" +
    parts.month +
    "-" +
    parts.day
  );
};

// ========================================
// FORMAT TIME IN INDIA
// ========================================

const formatIndianTime = (date) => {

  if (!date) {
    return null;
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      timeZone: ATTENDANCE_RULES.TIMEZONE,

      hour: "2-digit",

      minute: "2-digit",

      second: "2-digit",

      hour12: true,
    }
  ).format(new Date(date));
};

// ========================================
// CALCULATE LATE ARRIVAL
// ========================================

const calculateLateArrival = (checkIn) => {

  const parts = getIndianDateTime(checkIn);

  const arrivalMinutes =
    Number(parts.hour) * 60 +
    Number(parts.minute);

  const officeStartMinutes =
    ATTENDANCE_RULES.OFFICE_START_HOUR * 60 +
    ATTENDANCE_RULES.OFFICE_START_MINUTE;

  const allowedMinutes =
    officeStartMinutes +
    ATTENDANCE_RULES.GRACE_MINUTES;

  const isLate = arrivalMinutes > allowedMinutes;

  const lateMinutes = isLate
    ? arrivalMinutes - allowedMinutes
    : 0;

  return {
    isLate,
    lateMinutes,
  };
};

// ========================================
// CALCULATE WORKING MINUTES
// ========================================

const calculateWorkingMinutes = (
  checkIn,
  checkOut
) => {

  const startTime = new Date(checkIn).getTime();

  const endTime = new Date(checkOut).getTime();

  const difference = endTime - startTime;

  return Math.floor(difference / 60000);
};

// ========================================
// CALCULATE OVERTIME
// ========================================

const calculateOvertime = (workingMinutes) => {

  return Math.max(
    0,
    workingMinutes -
      ATTENDANCE_RULES.FULL_DAY_MINUTES
  );
};

// ========================================
// CALCULATE ATTENDANCE STATUS
// ========================================

const calculateAttendanceStatus = (
  workingMinutes
) => {

  if (
    workingMinutes >=
    ATTENDANCE_RULES.FULL_DAY_MINUTES
  ) {
    return "Present";
  }

  if (
    workingMinutes >=
    ATTENDANCE_RULES.HALF_DAY_MINUTES
  ) {
    return "Half Day";
  }

  return "Short Hours";
};

// ========================================
// FORMAT WORKING HOURS
// ========================================

const formatWorkingHours = (totalMinutes) => {

  const hours = Math.floor(totalMinutes / 60);

  const minutes = totalMinutes % 60;

  return `${hours}h ${minutes}m`;
};

// ========================================
// EXPORT ALL FUNCTIONS
// ========================================

module.exports = {

  ATTENDANCE_RULES,

  getIndianDate,

  getIndianDateTime,

  formatIndianTime,

  calculateLateArrival,

  calculateWorkingMinutes,

  calculateOvertime,

  calculateAttendanceStatus,

  formatWorkingHours,
};