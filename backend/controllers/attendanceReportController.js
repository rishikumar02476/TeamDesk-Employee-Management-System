const Attendance = require("../models/Attendance");

const Employee = require("../models/Employee");

const {
  getIndianDate,
  formatIndianTime,
  formatWorkingHours,
} = require("../utils/attendanceUtils");

const isValidDate = (value) => {

  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(value);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

const isWeekend = (date) => {

  const day = new Date(date).getUTCDay();

  return day === 0 || day === 6;
};

const escapeRegex = (value) => {

  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

const getPagination = (query) => {

  const {
    page = "1",
    limit = "10",
  } = query;

  if (
    typeof page !== "string" ||
    typeof limit !== "string" ||
    !/^[1-9]\d*$/.test(page) ||
    !/^[1-9]\d*$/.test(limit) ||
    Number(page) > 100000 ||
    Number(limit) > 100
  ) {
    return null;
  }

  const pageNumber = Number(page);

  const limitNumber = Number(limit);

  return {
    pageNumber,

    limitNumber,

    skip: (pageNumber - 1) * limitNumber,
  };
};

const resolveAttendanceStatus = (
  record,
  date,
  today
) => {

  if (record) {
    return record.status;
  }

  if (isWeekend(date)) {
    return "Weekend";
  }

  if (date === today) {
    return "Not Checked In";
  }

  return "Absent";
};

const buildEmployeeFilter = (
  date,
  search,
  department
) => {

  const nextDay = new Date(
    `${date}T00:00:00+05:30`
  );

  nextDay.setUTCDate(
    nextDay.getUTCDate() + 1
  );

  const filter = {

    isDeleted: false,

    status: {
      $in: ["Active", "On Leave"],
    },

    joiningDate: {
      $lt: nextDay,
    },
  };

  if (search.trim()) {

    const searchRegex = new RegExp(
      escapeRegex(search.trim()),
      "i"
    );

    filter.$or = [

      {
        name: searchRegex,
      },

      {
        employeeId: searchRegex,
      },

      {
        email: searchRegex,
      },

      {
        designation: searchRegex,
      },
    ];
  }

  if (department.trim()) {

    filter.department = department.trim();
  }

  return filter;
};

const buildDailyReport = async (
  date,
  search = "",
  department = ""
) => {

  const today = getIndianDate();

  const employeeFilter = buildEmployeeFilter(
    date,
    search,
    department
  );

  const employees = await Employee.find(
    employeeFilter
  )

    .select(
      "employeeId name department designation " +
      "profileImage workMode"
    )

    .sort({
      employeeId: 1,
    })

    .lean();

  const employeeIds = employees.map(
    (employee) => employee._id
  );

  const attendanceRecords = await Attendance.find({

    employee: {
      $in: employeeIds,
    },

    date,
  })

    .select("-__v")

    .lean();

  const attendanceMap = new Map();

  for (const record of attendanceRecords) {

    attendanceMap.set(
      record.employee.toString(),
      record
    );
  }

  const report = employees.map((employee) => {

    const record = attendanceMap.get(
      employee._id.toString()
    );

    const status = resolveAttendanceStatus(
      record,
      date,
      today
    );

    const workingMinutes =
      record?.workingMinutes || 0;

    const overtimeMinutes =
      record?.overtimeMinutes || 0;

    return {

      employeeId: employee.employeeId,

      employeeName: employee.name,

      department: employee.department,

      designation: employee.designation,

      profileImage: employee.profileImage,

      date,

      checkIn: formatIndianTime(
        record?.checkIn
      ),

      checkOut: formatIndianTime(
        record?.checkOut
      ),

      status,

      workMode:
        record?.workMode || employee.workMode,

      isLate: record?.isLate || false,

      lateMinutes: record?.lateMinutes || 0,

      workingMinutes,

      workingHours:
        formatWorkingHours(workingMinutes),

      overtimeMinutes,

      overtimeHours:
        formatWorkingHours(overtimeMinutes),

      isInferred: !record,
    };
  });

  return report;
};

const getAllAttendance = async (
  req,
  res,
  next
) => {
  try {

    const {
      date = getIndianDate(),
      search = "",
      department = "",
      status = "",
      late = "",
    } = req.query;

    if (
      [date, search, department, status, late]
        .some((value) => typeof value !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
      });
    }

    if (
      !isValidDate(date) ||
      date > getIndianDate()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or future attendance date",
      });
    }

    if (
      search.length > 100 ||
      department.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Search or department is too long",
      });
    }

    const allowedStatuses = [
      "Present",
      "Absent",
      "Half Day",
      "Short Hours",
      "Checked In",
      "On Leave",
      "Not Checked In",
      "Weekend",
    ];

    if (
      status &&
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance status",
      });
    }

    if (
      late &&
      !["true", "false"].includes(late)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid late filter",
      });
    }

    const pagination = getPagination(req.query);

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit",
      });
    }

    const {
      pageNumber,
      limitNumber,
      skip,
    } = pagination;

    let report = await buildDailyReport(
      date,
      search,
      department
    );

    if (status) {

      report = report.filter(
        (item) => item.status === status
      );
    }

    if (late) {

      report = report.filter(
        (item) => item.isLate === (late === "true")
      );
    }

    const totalRecords = report.length;

    const totalPages = Math.ceil(
      totalRecords / limitNumber
    );

    const attendance = report.slice(
      skip,
      skip + limitNumber
    );

    return res.status(200).json({

      success: true,

      message: "Attendance fetched successfully",

      date,

      count: attendance.length,

      pagination: {

        totalRecords,

        totalPages,

        currentPage: pageNumber,

        limit: limitNumber,

        hasNextPage: pageNumber < totalPages,

        hasPreviousPage:
          pageNumber > 1 && totalPages > 0,
      },

      attendance,
    });

  } catch (error) {

    next(error);
  }
};

const getAttendanceStats = async (
  req,
  res,
  next
) => {
  try {

    const {
      date = getIndianDate(),
      department = "",
    } = req.query;

    if (
      !isValidDate(date) ||
      date > getIndianDate() ||
      typeof department !== "string" ||
      department.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date or department",
      });
    }

    const report = await buildDailyReport(
      date,
      "",
      department
    );

    const stats = {

      totalEmployees: report.length,

      present: 0,

      absent: 0,

      checkedIn: 0,

      notCheckedIn: 0,

      halfDay: 0,

      shortHours: 0,

      onLeave: 0,

      weekend: 0,

      lateArrivals: 0,

      totalWorkingMinutes: 0,

      totalOvertimeMinutes: 0,
    };

    for (const record of report) {

      switch (record.status) {

        case "Present":
          stats.present++;
          break;

        case "Absent":
          stats.absent++;
          break;

        case "Checked In":
          stats.checkedIn++;
          break;

        case "Not Checked In":
          stats.notCheckedIn++;
          break;

        case "Half Day":
          stats.halfDay++;
          break;

        case "Short Hours":
          stats.shortHours++;
          break;

        case "On Leave":
          stats.onLeave++;
          break;

        case "Weekend":
          stats.weekend++;
          break;
      }

      if (record.isLate) {
        stats.lateArrivals++;
      }

      stats.totalWorkingMinutes +=
        record.workingMinutes;

      stats.totalOvertimeMinutes +=
        record.overtimeMinutes;
    }

    const attendedEmployees =
      stats.present +
      stats.checkedIn +
      stats.halfDay +
      stats.shortHours;

    const eligibleEmployees =
      stats.totalEmployees -
      stats.onLeave -
      stats.weekend;

    const attendancePercentage =
      eligibleEmployees > 0
        ? Number(
            (
              (attendedEmployees /
                eligibleEmployees) *
              100
            ).toFixed(2)
          )
        : 0;

    return res.status(200).json({

      success: true,

      message:
        "Attendance statistics fetched successfully",

      date,

      stats: {

        ...stats,

        attendedEmployees,

        eligibleEmployees,

        attendancePercentage,

        totalWorkingHours:
          formatWorkingHours(
            stats.totalWorkingMinutes
          ),

        totalOvertimeHours:
          formatWorkingHours(
            stats.totalOvertimeMinutes
          ),
      },
    });

  } catch (error) {

    next(error);
  }
};

const getEmployeeAttendanceHistory = async (
  req,
  res,
  next
) => {
  try {

    const { employeeId } = req.params;

    const {
      startDate,
      endDate,
    } = req.query;

    if (!/^EMP[0-9]{3,}$/i.test(employeeId)) {
      return res.status(400).json({

        success: false,

        message: "Invalid employee ID",
      });
    }

    const employeeFilter = {

      employeeId: employeeId.toUpperCase(),

      isDeleted: false,
    };

    if (req.user.role === "employee") {

      employeeFilter.user = req.user._id;
    }

    const employee = await Employee.findOne(
      employeeFilter
    )

      .select(
        "employeeId name department designation"
      )

      .lean();

    if (!employee) {
      return res.status(404).json({

        success: false,

        message:
          "Employee not found or access unavailable",
      });
    }

    if (
      (startDate !== undefined &&
        !isValidDate(startDate)) ||

      (endDate !== undefined &&
        !isValidDate(endDate))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format",
      });
    }

    if (
      startDate &&
      endDate &&
      startDate > endDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot exceed end date",
      });
    }

    const pagination = getPagination(req.query);

    if (!pagination) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit",
      });
    }

    const {
      pageNumber,
      limitNumber,
      skip,
    } = pagination;

    const filter = {

      employee: employee._id,
    };

    if (startDate || endDate) {

      filter.date = {};

      if (startDate) {
        filter.date.$gte = startDate;
      }

      if (endDate) {
        filter.date.$lte = endDate;
      }
    }

    const [
      records,
      totalRecords,
    ] = await Promise.all([

      Attendance.find(filter)

        .select(
          "date employeeId checkIn checkOut " +
          "status workingMinutes overtimeMinutes " +
          "isLate lateMinutes workMode"
        )

        .sort({
          date: -1,
        })

        .skip(skip)

        .limit(limitNumber)

        .lean(),

      Attendance.countDocuments(filter),
    ]);

    const history = records.map((record) => {

      return {

        ...record,

        checkIn: formatIndianTime(
          record.checkIn
        ),

        checkOut: formatIndianTime(
          record.checkOut
        ),

        workingHours: formatWorkingHours(
          record.workingMinutes
        ),

        overtimeHours: formatWorkingHours(
          record.overtimeMinutes
        ),
      };
    });

    return res.status(200).json({

      success: true,

      message:
        "Employee attendance history fetched successfully",

      employee,

      pagination: {

        totalRecords,

        totalPages: Math.ceil(
          totalRecords / limitNumber
        ),

        currentPage: pageNumber,

        limit: limitNumber,
      },

      history,
    });

  } catch (error) {

    next(error);
  }
};

const getMonthlyAttendance = async (
  req,
  res,
  next
) => {
  try {

    const { employeeId } = req.params;

    const today = getIndianDate();

    const {
      month = today.slice(0, 7),
    } = req.query;

    if (
      typeof month !== "string" ||
      !/^20\d{2}-(0[1-9]|1[0-2])$/.test(month) ||
      month > today.slice(0, 7)
    ) {
      return res.status(400).json({

        success: false,

        message:
          "Enter a valid current or past month in YYYY-MM format",
      });
    }

    if (!/^EMP[0-9]{3,}$/i.test(employeeId)) {
      return res.status(400).json({

        success: false,

        message: "Invalid employee ID",
      });
    }

    const employeeFilter = {

      employeeId: employeeId.toUpperCase(),

      isDeleted: false,
    };

    if (req.user.role === "employee") {

      employeeFilter.user = req.user._id;
    }

    const employee = await Employee.findOne(
      employeeFilter
    )

      .select(
        "employeeId name department designation joiningDate"
      )

      .lean();

    if (!employee) {
      return res.status(404).json({

        success: false,

        message:
          "Employee not found or access unavailable",
      });
    }

    const [year, monthNumber] =
      month.split("-").map(Number);

    const daysInMonth = new Date(
      Date.UTC(year, monthNumber, 0)
    ).getUTCDate();

    const startDate = `${month}-01`;

    const endDate =
      `${month}-${String(daysInMonth).padStart(2, "0")}`;

    const joiningDate = getIndianDate(
      employee.joiningDate
    );

    const records = await Attendance.find({

      employee: employee._id,

      date: {

        $gte: startDate,

        $lte: endDate,
      },
    }).lean();

    const attendanceMap = new Map();

    for (const record of records) {

      attendanceMap.set(
        record.date,
        record
      );
    }

    const summary = {

      calendarDays: daysInMonth,

      presentDays: 0,

      absentDays: 0,

      halfDays: 0,

      shortHoursDays: 0,

      leaveDays: 0,

      weekendDays: 0,

      checkedInDays: 0,

      pendingDays: 0,

      lateDays: 0,

      totalWorkingMinutes: 0,

      totalOvertimeMinutes: 0,
    };

    const attendance = [];

    for (
      let day = 1;
      day <= daysInMonth;
      day++
    ) {

      const currentDate =
        `${month}-${String(day).padStart(2, "0")}`;

      if (currentDate > today) {
        continue;
      }

      if (currentDate < joiningDate) {
        continue;
      }

      const record = attendanceMap.get(
        currentDate
      );

      const status = resolveAttendanceStatus(
        record,
        currentDate,
        today
      );

      switch (status) {

        case "Present":
          summary.presentDays++;
          break;

        case "Absent":
          summary.absentDays++;
          break;

        case "Half Day":
          summary.halfDays++;
          break;

        case "Short Hours":
          summary.shortHoursDays++;
          break;

        case "On Leave":
          summary.leaveDays++;
          break;

        case "Weekend":
          summary.weekendDays++;
          break;

        case "Checked In":
          summary.checkedInDays++;
          break;

        case "Not Checked In":
          summary.pendingDays++;
          break;
      }

      if (record?.isLate) {
        summary.lateDays++;
      }

      summary.totalWorkingMinutes +=
        record?.workingMinutes || 0;

      summary.totalOvertimeMinutes +=
        record?.overtimeMinutes || 0;

      attendance.push({

        date: currentDate,

        status,

        checkIn: formatIndianTime(
          record?.checkIn
        ),

        checkOut: formatIndianTime(
          record?.checkOut
        ),

        workingHours: formatWorkingHours(
          record?.workingMinutes || 0
        ),

        overtimeHours: formatWorkingHours(
          record?.overtimeMinutes || 0
        ),

        isLate: record?.isLate || false,

        lateMinutes:
          record?.lateMinutes || 0,

        isInferred: !record,
      });
    }

    const workingDays =
      summary.presentDays +
      summary.absentDays +
      summary.halfDays +
      summary.shortHoursDays;

    const creditedDays =
      summary.presentDays +
      summary.halfDays * 0.5;

    const attendancePercentage =
      workingDays > 0
        ? Number(
            (
              (creditedDays / workingDays) *
              100
            ).toFixed(2)
          )
        : 0;

    return res.status(200).json({

      success: true,

      message:
        "Monthly attendance fetched successfully",

      month,

      employee,

      summary: {

        ...summary,

        workingDays,

        creditedDays,

        attendancePercentage,

        totalWorkingHours:
          formatWorkingHours(
            summary.totalWorkingMinutes
          ),

        totalOvertimeHours:
          formatWorkingHours(
            summary.totalOvertimeMinutes
          ),
      },

      attendance,
    });

  } catch (error) {

    next(error);
  }
};

const getLateArrivals = async (
  req,
  res,
  next
) => {
  try {

    const {
      date = getIndianDate(),
      department = "",
    } = req.query;

    if (
      !isValidDate(date) ||
      date > getIndianDate() ||
      typeof department !== "string" ||
      department.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date or department",
      });
    }

    const report = await buildDailyReport(
      date,
      "",
      department
    );

    const lateEmployees = report.filter(
      (employee) => employee.isLate
    );

    lateEmployees.sort(
      (a, b) => b.lateMinutes - a.lateMinutes
    );

    return res.status(200).json({

      success: true,

      message: "Late arrivals fetched successfully",

      date,

      totalLateEmployees: lateEmployees.length,

      employees: lateEmployees,
    });

  } catch (error) {

    next(error);
  }
};

const getAbsentEmployees = async (
  req,
  res,
  next
) => {
  try {

    const {
      date = getIndianDate(),
      department = "",
    } = req.query;

    if (
      !isValidDate(date) ||
      date > getIndianDate() ||
      typeof department !== "string" ||
      department.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date or department",
      });
    }

    const report = await buildDailyReport(
      date,
      "",
      department
    );

    const absentEmployees = report.filter(
      (employee) => employee.status === "Absent"
    );

    const pendingEmployees = report.filter(
      (employee) =>
        employee.status === "Not Checked In"
    );

    return res.status(200).json({

      success: true,

      message:
        "Absent employees fetched successfully",

      date,

      totalAbsent: absentEmployees.length,

      totalPending: pendingEmployees.length,

      absentEmployees,

      pendingEmployees,
    });

  } catch (error) {

    next(error);
  }
};

module.exports = {

  getAllAttendance,

  getAttendanceStats,

  getEmployeeAttendanceHistory,

  getMonthlyAttendance,

  getLateArrivals,

  getAbsentEmployees,
};