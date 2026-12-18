const Employee = require("../models/Employee");

const Department = require("../models/Department");

const Attendance = require("../models/Attendance");

const Leave = require("../models/Leave");

const Payroll = require("../models/Payroll");

const {
  getIndianDate,
  formatIndianTime,
  formatWorkingHours,
} = require("../utils/attendanceUtils");

// ========================================
// CUSTOM REPORT ERROR
// ========================================

const reportError = (message) => {

  const error = new Error(message);

  error.isReportError = true;

  return error;
};

const handleReportError = (error, res, next) => {

  if (error.isReportError) {

    return res.status(400).json({

      success: false,
      message: error.message,
    });
  }

  next(error);
};

// ========================================
// ESCAPE SEARCH CHARACTERS
// ========================================

const escapeRegex = (value) => {

  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

// ========================================
// DATE VALIDATION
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
// DATE RANGE HELPER
// ========================================

const getDateRange = (query) => {

  const {
    startDate,
    endDate,
    month,
  } = query;

  // Monthly report

  if (month !== undefined) {

    if (
      typeof month !== "string" ||
      !/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)
    ) {

      throw reportError(
        "Invalid month. Use YYYY-MM"
      );
    }

    if (
      startDate !== undefined ||
      endDate !== undefined
    ) {

      throw reportError(
        "Use either month or date range"
      );
    }

    const [year, monthNumber] =
      month.split("-").map(Number);

    const lastDay = new Date(
      Date.UTC(year, monthNumber, 0)
    ).getUTCDate();

    return {

      startDate: `${month}-01`,

      endDate:
        `${month}-${String(lastDay).padStart(2, "0")}`,
    };
  }

  // Custom date range

  if (
    startDate !== undefined ||
    endDate !== undefined
  ) {

    if (
      !isValidDate(startDate) ||
      !isValidDate(endDate)
    ) {

      throw reportError(
        "Provide valid startDate and endDate"
      );
    }

    if (startDate > endDate) {

      throw reportError(
        "Start date cannot exceed end date"
      );
    }

    return {
      startDate,
      endDate,
    };
  }

  return null;
};

// ========================================
// PAGINATION HELPER
// ========================================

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

    throw reportError(
      "Invalid page or limit"
    );
  }

  const pageNumber = Number(page);

  const limitNumber = Number(limit);

  return {

    pageNumber,

    limitNumber,

    skip: (pageNumber - 1) * limitNumber,
  };
};

// ========================================
// RESPONSE PAGINATION
// ========================================

const buildPagination = (
  totalRecords,
  pagination
) => {

  const {
    pageNumber,
    limitNumber,
  } = pagination;

  const totalPages = Math.ceil(
    totalRecords / limitNumber
  );

  return {

    totalRecords,

    totalPages,

    currentPage: pageNumber,

    limit: limitNumber,

    hasNextPage:
      pageNumber < totalPages,

    hasPreviousPage:
      pageNumber > 1 && totalPages > 0,
  };
};

// ========================================
// VALIDATE FILTER TEXT
// ========================================

const getText = (value) => {

  if (value === undefined) {
    return "";
  }

  if (
    typeof value !== "string" ||
    value.length > 100
  ) {

    throw reportError(
      "Invalid search or filter value"
    );
  }

  return value.trim();
};

// ========================================
// FIND MATCHING EMPLOYEE IDS
// ========================================

const getMatchingEmployeeIds = async (
  query
) => {

  const department = getText(
    query.department
  );

  const search = getText(query.search);

  const employeeId = getText(
    query.employeeId
  );

  if (!department && !search && !employeeId) {
    return null;
  }

  const filter = {};

  if (department) {
    filter.department = department;
  }

  if (employeeId) {
    filter.employeeId =
      employeeId.toUpperCase();
  }

  if (search) {

    const regex = new RegExp(
      escapeRegex(search),
      "i"
    );

    filter.$or = [

      { name: regex },

      { employeeId: regex },

      { email: regex },

      { designation: regex },
    ];
  }

  const employees = await Employee.find(
    filter
  ).select("_id").lean();

  return employees.map(
    (employee) => employee._id
  );
};

// ========================================
// EMPLOYEE REPORT
// GET /api/reports/employees
// ========================================

const getEmployeeReport = async (
  req,
  res,
  next
) => {

  try {

    const pagination = getPagination(
      req.query
    );

    const {
      skip,
      limitNumber,
    } = pagination;

    const dateRange = getDateRange(
      req.query
    );

    const search = getText(req.query.search);

    const department = getText(
      req.query.department
    );

    const status = getText(req.query.status);

    const workMode = getText(
      req.query.workMode
    );

    const filter = {
      isDeleted: false,
    };

    // Employee search

    if (search) {

      const regex = new RegExp(
        escapeRegex(search),
        "i"
      );

      filter.$or = [

        { name: regex },

        { email: regex },

        { employeeId: regex },

        { designation: regex },
      ];
    }

    // Department filter

    if (department) {
      filter.department = department;
    }

    // Status filter

    if (status) {

      const allowed = [
        "Active",
        "Inactive",
        "On Leave",
        "Resigned",
        "Terminated",
      ];

      if (!allowed.includes(status)) {

        throw reportError(
          "Invalid employee status"
        );
      }

      filter.status = status;
    }

    // Work mode filter

    if (workMode) {

      if (
        !["Remote", "Onsite", "Hybrid"]
          .includes(workMode)
      ) {

        throw reportError(
          "Invalid work mode"
        );
      }

      filter.workMode = workMode;
    }

    // Filter by joining date

    if (dateRange) {

      const start = new Date(
        `${dateRange.startDate}T00:00:00+05:30`
      );

      const end = new Date(
        `${dateRange.endDate}T00:00:00+05:30`
      );

      end.setUTCDate(
        end.getUTCDate() + 1
      );

      filter.joiningDate = {

        $gte: start,

        $lt: end,
      };
    }

    const [
      employees,
      summaryRows,
    ] = await Promise.all([

      Employee.find(filter)

        .select(
          "employeeId name email phone " +
          "department designation status " +
          "workMode employmentType joiningDate"
        )

        .sort({
          joiningDate: -1,
          _id: -1,
        })

        .skip(skip)

        .limit(limitNumber)

        .lean(),

      Employee.aggregate([

        {
          $match: filter,
        },

        {
          $group: {

            _id: "$status",

            count: {
              $sum: 1,
            },
          },
        },
      ]),
    ]);

    const summary = {

      totalEmployees: 0,

      active: 0,

      inactive: 0,

      onLeave: 0,

      resigned: 0,

      terminated: 0,
    };

    for (const item of summaryRows) {

      summary.totalEmployees += item.count;

      switch (item._id) {

        case "Active":
          summary.active = item.count;
          break;

        case "Inactive":
          summary.inactive = item.count;
          break;

        case "On Leave":
          summary.onLeave = item.count;
          break;

        case "Resigned":
          summary.resigned = item.count;
          break;

        case "Terminated":
          summary.terminated = item.count;
          break;
      }
    }

    return res.status(200).json({

      success: true,

      message: "Employee report generated",

      reportType: "Employee Report",

      generatedAt: new Date(),

      dateRange,

      summary,

      pagination: buildPagination(
        summary.totalEmployees,
        pagination
      ),

      employees,
    });

  } catch (error) {

    return handleReportError(
      error,
      res,
      next
    );
  }
};

// ========================================
// ATTENDANCE REPORT
// GET /api/reports/attendance
// ========================================

const getAttendanceReport = async (
  req,
  res,
  next
) => {

  try {

    const pagination = getPagination(
      req.query
    );

    const {
      skip,
      limitNumber,
    } = pagination;

    const today = getIndianDate();

    const dateRange =
      getDateRange(req.query) || {

        startDate:
          `${today.slice(0, 7)}-01`,

        endDate: today,
      };

    const filter = {

      date: {

        $gte: dateRange.startDate,

        $lte: dateRange.endDate,
      },
    };

    const status = getText(req.query.status);

    if (status) {

      const allowed = [

        "Present",

        "Absent",

        "Checked In",

        "Half Day",

        "Short Hours",

        "On Leave",
      ];

      if (!allowed.includes(status)) {

        throw reportError(
          "Invalid attendance status"
        );
      }

      filter.status = status;
    }

    const employeeIds =
      await getMatchingEmployeeIds(
        req.query
      );

    if (employeeIds !== null) {

      filter.employee = {
        $in: employeeIds,
      };
    }

    const [
      records,
      summaryRows,
    ] = await Promise.all([

      Attendance.find(filter)

        .select(
          "employee employeeId date checkIn " +
          "checkOut status workingMinutes " +
          "overtimeMinutes isLate lateMinutes " +
          "workMode"
        )

        .populate(
          "employee",
          "name department designation"
        )

        .sort({
          date: -1,
          employeeId: 1,
          _id: 1,
        })

        .skip(skip)

        .limit(limitNumber)

        .lean(),

      Attendance.aggregate([

        {
          $match: filter,
        },

        {
          $group: {

            _id: "$status",

            count: {
              $sum: 1,
            },

            workingMinutes: {
              $sum: "$workingMinutes",
            },

            overtimeMinutes: {
              $sum: "$overtimeMinutes",
            },

            lateCount: {

              $sum: {
                $cond: [
                  "$isLate",
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    const summary = {

      totalRecords: 0,

      present: 0,

      absent: 0,

      halfDay: 0,

      shortHours: 0,

      checkedIn: 0,

      onLeave: 0,

      lateArrivals: 0,

      totalWorkingMinutes: 0,

      totalOvertimeMinutes: 0,
    };

    for (const item of summaryRows) {

      summary.totalRecords += item.count;

      summary.totalWorkingMinutes +=
        item.workingMinutes;

      summary.totalOvertimeMinutes +=
        item.overtimeMinutes;

      summary.lateArrivals +=
        item.lateCount;

      switch (item._id) {

        case "Present":
          summary.present = item.count;
          break;

        case "Absent":
          summary.absent = item.count;
          break;

        case "Half Day":
          summary.halfDay = item.count;
          break;

        case "Short Hours":
          summary.shortHours = item.count;
          break;

        case "Checked In":
          summary.checkedIn = item.count;
          break;

        case "On Leave":
          summary.onLeave = item.count;
          break;
      }
    }

    const attendance = records.map(
      (record) => ({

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
      })
    );

    return res.status(200).json({

      success: true,

      message: "Attendance report generated",

      reportType: "Attendance Report",

      generatedAt: new Date(),

      dateRange,

      summary: {

        ...summary,

        totalWorkingHours:
          formatWorkingHours(
            summary.totalWorkingMinutes
          ),

        totalOvertimeHours:
          formatWorkingHours(
            summary.totalOvertimeMinutes
          ),
      },

      pagination: buildPagination(
        summary.totalRecords,
        pagination
      ),

      attendance,
    });

  } catch (error) {

    return handleReportError(
      error,
      res,
      next
    );
  }
};

// ========================================
// LEAVE REPORT
// GET /api/reports/leaves
// ========================================

const getLeaveReport = async (
  req,
  res,
  next
) => {

  try {

    const pagination = getPagination(
      req.query
    );

    const {
      skip,
      limitNumber,
    } = pagination;

    const dateRange = getDateRange(
      req.query
    );

    const status = getText(req.query.status);

    const leaveType = getText(
      req.query.leaveType
    );

    const filter = {};

    if (status) {

      if (
        ![
          "Pending",
          "Approved",
          "Rejected",
          "Cancelled",
        ].includes(status)
      ) {

        throw reportError(
          "Invalid leave status"
        );
      }

      filter.status = status;
    }

    if (leaveType) {

      if (
        ![
          "Casual Leave",
          "Sick Leave",
          "Earned Leave",
          "Unpaid Leave",
        ].includes(leaveType)
      ) {

        throw reportError(
          "Invalid leave type"
        );
      }

      filter.leaveType = leaveType;
    }

    if (dateRange) {

      filter.leaveDates = {

        $elemMatch: {

          $gte: dateRange.startDate,

          $lte: dateRange.endDate,
        },
      };
    }

    const employeeIds =
      await getMatchingEmployeeIds(
        req.query
      );

    if (employeeIds !== null) {

      filter.employee = {
        $in: employeeIds,
      };
    }

    // Count only leave days within range

    const daysExpression = dateRange

      ? {
          $size: {

            $filter: {

              input: "$leaveDates",

              as: "day",

              cond: {

                $and: [

                  {
                    $gte: [
                      "$$day",
                      dateRange.startDate,
                    ],
                  },

                  {
                    $lte: [
                      "$$day",
                      dateRange.endDate,
                    ],
                  },
                ],
              },
            },
          },
        }

      : "$totalDays";

    const [
      leaves,
      summaryRows,
    ] = await Promise.all([

      Leave.find(filter)

        .select(
          "employee employeeId leaveType " +
          "startDate endDate totalDays " +
          "leaveDates status createdAt"
        )

        .populate(
          "employee",
          "name department designation"
        )

        .sort({
          createdAt: -1,
          _id: -1,
        })

        .skip(skip)

        .limit(limitNumber)

        .lean(),

      Leave.aggregate([

        {
          $match: filter,
        },

        {
          $group: {

            _id: "$status",

            count: {
              $sum: 1,
            },

            days: {
              $sum: daysExpression,
            },
          },
        },
      ]),
    ]);

    const summary = {

      totalApplications: 0,

      pending: 0,

      approved: 0,

      rejected: 0,

      cancelled: 0,

      approvedLeaveDays: 0,
    };

    for (const item of summaryRows) {

      summary.totalApplications += item.count;

      switch (item._id) {

        case "Pending":
          summary.pending = item.count;
          break;

        case "Approved":
          summary.approved = item.count;
          summary.approvedLeaveDays = item.days;
          break;

        case "Rejected":
          summary.rejected = item.count;
          break;

        case "Cancelled":
          summary.cancelled = item.count;
          break;
      }
    }

    const leaveReport = leaves.map(
      (leave) => {

        const { leaveDates, ...details } = leave;

        const daysInRange = dateRange

          ? leaveDates.filter(
              (date) =>
                date >= dateRange.startDate &&
                date <= dateRange.endDate
            ).length

          : leave.totalDays;

        return {

          ...details,

          daysInRange,
        };
      }
    );

    return res.status(200).json({

      success: true,

      message: "Leave report generated",

      reportType: "Leave Report",

      generatedAt: new Date(),

      dateRange,

      summary,

      pagination: buildPagination(
        summary.totalApplications,
        pagination
      ),

      leaves: leaveReport,
    });

  } catch (error) {

    return handleReportError(
      error,
      res,
      next
    );
  }
};

// ========================================
// PAYROLL REPORT
// GET /api/reports/payroll
// ADMIN ONLY
// ========================================

const getPayrollReport = async (
  req,
  res,
  next
) => {

  try {

    const pagination = getPagination(
      req.query
    );

    const {
      skip,
      limitNumber,
    } = pagination;

    const dateRange = getDateRange(
      req.query
    );

    const department = getText(
      req.query.department
    );

    const paymentStatus = getText(
      req.query.paymentStatus
    );

    const search = getText(req.query.search);

    const filter = {

      isTrainingRecord: true,
    };

    // Payroll month filter

    if (dateRange) {

      filter.month = {

        $gte: dateRange.startDate.slice(0, 7),

        $lte: dateRange.endDate.slice(0, 7),
      };
    }

    if (department) {

      filter.department = department;
    }

    if (paymentStatus) {

      if (
        !["Paid", "Unpaid"].includes(
          paymentStatus
        )
      ) {

        throw reportError(
          "Invalid payment status"
        );
      }

      filter.paymentStatus = paymentStatus;
    }

    if (search) {

      const regex = new RegExp(
        escapeRegex(search),
        "i"
      );

      filter.$or = [

        { employeeName: regex },

        { employeeId: regex },

        { designation: regex },
      ];
    }

    const [
      payrolls,
      summaryRows,
    ] = await Promise.all([

      Payroll.find(filter)

        .select(
          "employeeId employeeName department " +
          "designation month monthlySalary " +
          "grossSalary totalDeductions netSalary " +
          "providentFund paymentStatus " +
          "paymentMethod paymentDate " +
          "unpaidLeaveDays isTrainingRecord"
        )

        .sort({
          month: -1,
          employeeId: 1,
          _id: 1,
        })

        .skip(skip)

        .limit(limitNumber)

        .lean(),

      Payroll.aggregate([

        {
          $match: filter,
        },

        {
          $group: {

            _id: "$paymentStatus",

            count: {
              $sum: 1,
            },

            grossSalary: {
              $sum: "$grossSalary",
            },

            deductions: {
              $sum: "$totalDeductions",
            },

            providentFund: {
              $sum: "$providentFund",
            },

            netSalary: {
              $sum: "$netSalary",
            },
          },
        },
      ]),
    ]);

    const summary = {

      totalPayrolls: 0,

      paidPayrolls: 0,

      unpaidPayrolls: 0,

      totalGrossSalary: 0,

      totalDeductions: 0,

      totalProvidentFund: 0,

      totalNetSalary: 0,

      totalPaidAmount: 0,

      totalPendingAmount: 0,
    };

    for (const item of summaryRows) {

      summary.totalPayrolls += item.count;

      summary.totalGrossSalary +=
        item.grossSalary;

      summary.totalDeductions +=
        item.deductions;

      summary.totalProvidentFund +=
        item.providentFund;

      summary.totalNetSalary +=
        item.netSalary;

      if (item._id === "Paid") {

        summary.paidPayrolls = item.count;

        summary.totalPaidAmount =
          item.netSalary;
      }

      if (item._id === "Unpaid") {

        summary.unpaidPayrolls = item.count;

        summary.totalPendingAmount =
          item.netSalary;
      }
    }

    return res.status(200).json({

      success: true,

      message: "Payroll report generated",

      reportType: "Payroll Report",

      isTrainingRecord: true,

      generatedAt: new Date(),

      dateRange,

      summary,

      pagination: buildPagination(
        summary.totalPayrolls,
        pagination
      ),

      payrolls,
    });

  } catch (error) {

    return handleReportError(
      error,
      res,
      next
    );
  }
};

// ========================================
// DEPARTMENT REPORT
// GET /api/reports/departments
// ========================================

const getDepartmentReport = async (
  req,
  res,
  next
) => {

  try {

    const pagination = getPagination(
      req.query
    );

    const {
      skip,
      limitNumber,
    } = pagination;

    const search = getText(req.query.search);

    const status = getText(req.query.status);

    const filter = {

      isDeleted: false,
    };

    if (search) {

      const regex = new RegExp(
        escapeRegex(search),
        "i"
      );

      filter.$or = [

        { name: regex },

        { departmentId: regex },

        { location: regex },

        { code: regex },
      ];
    }

    if (status) {

      if (
        !["Active", "Inactive"].includes(status)
      ) {

        throw reportError(
          "Invalid department status"
        );
      }

      filter.status = status;
    }

    const [

      departments,

      employeeCounts,

    ] = await Promise.all([

      Department.find(filter)

        .select(
          "departmentId name code location " +
          "status description createdAt"
        )

        .sort({
          name: 1,
          _id: 1,
        })

        .lean(),

      Employee.aggregate([

        {
          $match: {
            isDeleted: false,
          },
        },

        {
          $group: {

            _id: "$department",

            totalEmployees: {
              $sum: 1,
            },

            activeEmployees: {

              $sum: {

                $cond: [

                  {
                    $eq: [
                      "$status",
                      "Active",
                    ],
                  },

                  1,

                  0,
                ],
              },
            },

            remoteEmployees: {

              $sum: {

                $cond: [

                  {
                    $eq: [
                      "$workMode",
                      "Remote",
                    ],
                  },

                  1,

                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    const normalizeName = (name) => {

      return String(name || "")
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase();
    };

    const employeeMap = new Map();

    for (const item of employeeCounts) {

      const key = normalizeName(item._id);

      const previous = employeeMap.get(key) || {

        totalEmployees: 0,

        activeEmployees: 0,

        remoteEmployees: 0,
      };

      employeeMap.set(key, {

        totalEmployees:
          previous.totalEmployees +
          item.totalEmployees,

        activeEmployees:
          previous.activeEmployees +
          item.activeEmployees,

        remoteEmployees:
          previous.remoteEmployees +
          item.remoteEmployees,
      });
    }

    const report = departments.map(
      (department) => {

        const employeeData =
          employeeMap.get(
            normalizeName(department.name)
          );

        return {

          ...department,

          totalEmployees:
            employeeData?.totalEmployees || 0,

          activeEmployees:
            employeeData?.activeEmployees || 0,

          remoteEmployees:
            employeeData?.remoteEmployees || 0,
        };
      }
    );

    const summary = {

      totalDepartments: report.length,

      activeDepartments: report.filter(
        (item) => item.status === "Active"
      ).length,

      inactiveDepartments: report.filter(
        (item) => item.status === "Inactive"
      ).length,

      totalEmployees: report.reduce(
        (total, item) =>
          total + item.totalEmployees,
        0
      ),

      activeEmployees: report.reduce(
        (total, item) =>
          total + item.activeEmployees,
        0
      ),

      remoteEmployees: report.reduce(
        (total, item) =>
          total + item.remoteEmployees,
        0
      ),
    };

    const paginatedReport = report.slice(
      skip,
      skip + limitNumber
    );

    return res.status(200).json({

      success: true,

      message: "Department report generated",

      reportType: "Department Report",

      generatedAt: new Date(),

      summary,

      pagination: buildPagination(
        report.length,
        pagination
      ),

      departments: paginatedReport,
    });

  } catch (error) {

    return handleReportError(
      error,
      res,
      next
    );
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {

  getEmployeeReport,

  getAttendanceReport,

  getLeaveReport,

  getPayrollReport,

  getDepartmentReport,
};