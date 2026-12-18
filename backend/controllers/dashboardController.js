const Employee = require("../models/Employee");

const Department = require("../models/Department");

const Attendance = require("../models/Attendance");

const Leave = require("../models/Leave");

const Payroll = require("../models/Payroll");

const {
  getIndianDate,
} = require("../utils/attendanceUtils");

// ========================================
// CALCULATE PERCENTAGE
// ========================================

const calculatePercentage = (value, total) => {

  if (total === 0) {
    return 0;
  }

  return Number(
    ((value / total) * 100).toFixed(2)
  );
};

// ========================================
// NORMALIZE DEPARTMENT NAME
// ========================================

const normalizeName = (name) => {

  return String(name || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
};

// ========================================
// GET LAST SIX MONTHS
// ========================================

const getLastSixMonths = (today) => {

  const [year, month] = today
    .split("-")
    .map(Number);

  const months = [];

  for (let i = 5; i >= 0; i--) {

    const date = new Date(
      Date.UTC(year, month - 1 - i, 1)
    );

    const monthKey = date
      .toISOString()
      .slice(0, 7);

    const monthName = new Intl.DateTimeFormat(
      "en-US",
      {
        month: "short",
        timeZone: "UTC",
      }
    ).format(date);

    months.push({

      month: monthName,

      monthKey,
    });
  }

  return months;
};

// ========================================
// GET EMPLOYEE STATISTICS
// ========================================

const getEmployeeStatistics = async (today) => {

  const currentMonth = today.slice(0, 7);

  const monthStart = new Date(
    `${currentMonth}-01T00:00:00+05:30`
  );

  const tomorrow = new Date(
    `${today}T00:00:00+05:30`
  );

  tomorrow.setUTCDate(
    tomorrow.getUTCDate() + 1
  );

  const employeeFilter = {

    isDeleted: false,

    joiningDate: {
      $lt: tomorrow,
    },
  };

  const [

    totalEmployees,

    activeEmployees,

    inactiveEmployees,

    onLeaveEmployees,

    newEmployees,

    remoteEmployees,

    totalDepartments,

  ] = await Promise.all([

    Employee.countDocuments(employeeFilter),

    Employee.countDocuments({

      ...employeeFilter,

      status: "Active",
    }),

    Employee.countDocuments({

      ...employeeFilter,

      status: "Inactive",
    }),

    Employee.countDocuments({

      ...employeeFilter,

      status: "On Leave",
    }),

    Employee.countDocuments({

      isDeleted: false,

      joiningDate: {

        $gte: monthStart,

        $lt: tomorrow,
      },
    }),

    Employee.countDocuments({

      ...employeeFilter,

      workMode: "Remote",
    }),

    Department.countDocuments({

      isDeleted: false,

      status: "Active",
    }),
  ]);

  // Approximate opening employee count

  const openingEmployeeCount = Math.max(
    totalEmployees - newEmployees,
    0
  );

  const employeeGrowthPercentage =
    openingEmployeeCount > 0

      ? calculatePercentage(
          newEmployees,
          openingEmployeeCount
        )

      : null;

  return {

    totalEmployees,

    activeEmployees,

    inactiveEmployees,

    onLeaveEmployees,

    newEmployees,

    remoteEmployees,

    totalDepartments,

    employeeGrowthPercentage,
  };
};

// ========================================
// TODAY'S ATTENDANCE STATISTICS
// ========================================

const getTodayAttendanceStats = async (
  today
) => {

  const tomorrow = new Date(
    `${today}T00:00:00+05:30`
  );

  tomorrow.setUTCDate(
    tomorrow.getUTCDate() + 1
  );

  // Fetch eligible employees

  const employees = await Employee.find({

    isDeleted: false,

    status: {

      $in: ["Active", "On Leave"],
    },

    joiningDate: {

      $lt: tomorrow,
    },

  }).select("_id").lean();

  const employeeIds = employees.map(
    (employee) => employee._id
  );

  const attendance = await Attendance.find({

    date: today,

    employee: {
      $in: employeeIds,
    },

  }).select(
    "employee status isLate workingMinutes overtimeMinutes"
  ).lean();

  const stats = {

    totalEligibleEmployees: employees.length,

    presentToday: 0,

    absentToday: 0,

    onLeaveToday: 0,

    checkedIn: 0,

    completedFullDay: 0,

    halfDay: 0,

    shortHours: 0,

    lateArrivals: 0,

    notCheckedIn: 0,

    weekend: 0,

    totalWorkingMinutes: 0,

    totalOvertimeMinutes: 0,
  };

  for (const record of attendance) {

    switch (record.status) {

      case "Present":

        stats.completedFullDay++;

        stats.presentToday++;

        break;

      case "Checked In":

        stats.checkedIn++;

        stats.presentToday++;

        break;

      case "Half Day":

        stats.halfDay++;

        stats.presentToday++;

        break;

      case "Short Hours":

        stats.shortHours++;

        stats.presentToday++;

        break;

      case "Absent":

        stats.absentToday++;

        break;

      case "On Leave":

        stats.onLeaveToday++;

        break;
    }

    if (record.isLate) {

      stats.lateArrivals++;
    }

    stats.totalWorkingMinutes +=
      record.workingMinutes || 0;

    stats.totalOvertimeMinutes +=
      record.overtimeMinutes || 0;
  }

  // Employees without attendance records

  const missingRecords = Math.max(
    0,
    employees.length - attendance.length
  );

  const day = new Date(today).getUTCDay();

  const isWeekend = day === 0 || day === 6;

  if (isWeekend) {

    stats.weekend = missingRecords;

  } else {

    stats.notCheckedIn = missingRecords;
  }

  // Calculate attendance percentage

  const eligibleForAttendance =
    employees.length -
    stats.onLeaveToday -
    stats.weekend;

  const attendancePercentage =
    calculatePercentage(

      stats.presentToday,

      eligibleForAttendance
    );

  return {

    ...stats,

    attendancePercentage,
  };
};

// ========================================
// LAST SIX MONTHS ATTENDANCE CHART
// ========================================

const getAttendanceChart = async (today) => {

  const months = getLastSixMonths(today);

  const startDate =
    `${months[0].monthKey}-01`;

  const records = await Attendance.aggregate([

    {
      $match: {

        date: {

          $gte: startDate,

          $lte: today,
        },
      },
    },

    // Group records by date

    {
      $group: {

        _id: "$date",

        present: {

          $sum: {

            $cond: [

              {
                $in: [

                  "$status",

                  [
                    "Present",
                    "Checked In",
                    "Half Day",
                    "Short Hours",
                  ],
                ],
              },

              1,

              0,
            ],
          },
        },

        absent: {

          $sum: {

            $cond: [

              {
                $eq: [
                  "$status",
                  "Absent",
                ],
              },

              1,

              0,
            ],
          },
        },

        onLeave: {

          $sum: {

            $cond: [

              {
                $eq: [
                  "$status",
                  "On Leave",
                ],
              },

              1,

              0,
            ],
          },
        },

        late: {

          $sum: {

            $cond: [

              {
                $eq: ["$isLate", true],
              },

              1,

              0,
            ],
          },
        },
      },
    },

    // Calculate monthly averages

    {
      $group: {

        _id: {

          $substrBytes: [
            "$_id",
            0,
            7,
          ],
        },

        present: {
          $avg: "$present",
        },

        absent: {
          $avg: "$absent",
        },

        onLeave: {
          $avg: "$onLeave",
        },

        late: {
          $avg: "$late",
        },

        recordedDays: {
          $sum: 1,
        },
      },
    },

    {
      $sort: {
        _id: 1,
      },
    },
  ]);

  const attendanceMap = new Map();

  for (const record of records) {

    attendanceMap.set(
      record._id,
      record
    );
  }

  return months.map((month) => {

    const record = attendanceMap.get(
      month.monthKey
    );

    return {

      month: month.month,

      monthKey: month.monthKey,

      present: Math.round(
        record?.present || 0
      ),

      absent: Math.round(
        record?.absent || 0
      ),

      onLeave: Math.round(
        record?.onLeave || 0
      ),

      late: Math.round(
        record?.late || 0
      ),

      recordedDays:
        record?.recordedDays || 0,
    };
  });
};

// ========================================
// DEPARTMENT DISTRIBUTION CHART
// ========================================

const getDepartmentChart = async (today) => {

  const tomorrow = new Date(
    `${today}T00:00:00+05:30`
  );

  tomorrow.setUTCDate(
    tomorrow.getUTCDate() + 1
  );

  const [

    departments,

    employeeCounts,

  ] = await Promise.all([

    Department.find({

      isDeleted: false,

    })

      .select("name departmentId")

      .sort({ name: 1 })

      .lean(),

    Employee.aggregate([

      {
        $match: {

          isDeleted: false,

          joiningDate: {
            $lt: tomorrow,
          },
        },
      },

      {
        $group: {

          _id: "$department",

          count: {
            $sum: 1,
          },
        },
      },
    ]),
  ]);

  const countMap = new Map();

  let totalEmployees = 0;

  for (const item of employeeCounts) {

    const key = normalizeName(item._id);

    countMap.set(
      key,
      (countMap.get(key) || 0) + item.count
    );

    totalEmployees += item.count;
  }

  const chartData = departments.map(
    (department) => {

      const key = normalizeName(
        department.name
      );

      const employeeCount =
        countMap.get(key) || 0;

      countMap.delete(key);

      return {

        departmentId:
          department.departmentId,

        name: department.name,

        value: employeeCount,

        percentage: calculatePercentage(
          employeeCount,
          totalEmployees
        ),
      };
    }
  );

  // Handle employees without matching department

  const unmatchedEmployees = Array.from(
    countMap.values()
  ).reduce(
    (total, value) => total + value,
    0
  );

  if (unmatchedEmployees > 0) {

    chartData.push({

      departmentId: null,

      name: "Unassigned",

      value: unmatchedEmployees,

      percentage: calculatePercentage(
        unmatchedEmployees,
        totalEmployees
      ),
    });
  }

  return {

    totalEmployees,

    departments: chartData,
  };
};

// ========================================
// RECENTLY JOINED EMPLOYEES
// ========================================

const getRecentEmployees = async (today) => {

  const tomorrow = new Date(
    `${today}T00:00:00+05:30`
  );

  tomorrow.setUTCDate(
    tomorrow.getUTCDate() + 1
  );

  const employees = await Employee.find({

    isDeleted: false,

    joiningDate: {
      $lt: tomorrow,
    },

  })

    .select(
      "employeeId name email department " +
      "designation joiningDate profileImage " +
      "status workMode"
    )

    .sort({

      joiningDate: -1,

      createdAt: -1,
    })

    .limit(5)

    .lean();

  return employees;
};

// ========================================
// LEAVE STATISTICS
// ========================================

const getLeaveStatistics = async (today) => {

  const year = Number(
    today.slice(0, 4)
  );

  const [

    pendingLeaves,

    approvedLeaves,

    rejectedLeaves,

    cancelledLeaves,

  ] = await Promise.all([

    Leave.countDocuments({

      status: "Pending",
    }),

    Leave.countDocuments({

      year,

      status: "Approved",
    }),

    Leave.countDocuments({

      year,

      status: "Rejected",
    }),

    Leave.countDocuments({

      year,

      status: "Cancelled",
    }),
  ]);

  return {

    year,

    pendingLeaves,

    approvedLeaves,

    rejectedLeaves,

    cancelledLeaves,
  };
};

// ========================================
// PENDING LEAVE REQUESTS
// ========================================

const getPendingLeaves = async () => {

  const leaves = await Leave.find({

    status: "Pending",

  })

    .select(
      "employee employeeId leaveType " +
      "startDate endDate totalDays " +
      "status createdAt"
    )

    .populate(
      "employee",
      "name department profileImage"
    )

    .sort({

      createdAt: -1,
    })

    .limit(5)

    .lean();

  return leaves;
};

// ========================================
// CURRENT MONTH PAYROLL SUMMARY
// ADMIN ONLY
// ========================================

const getPayrollSummary = async (today) => {

  const month = today.slice(0, 7);

  const [summary] = await Payroll.aggregate([

    {
      $match: {

        month,

        isTrainingRecord: true,
      },
    },

    {
      $group: {

        _id: null,

        totalPayrolls: {

          $sum: 1,
        },

        totalSalary: {

          $sum: "$netSalary",
        },

        totalGrossSalary: {

          $sum: "$grossSalary",
        },

        totalDeductions: {

          $sum: "$totalDeductions",
        },

        paidEmployees: {

          $sum: {

            $cond: [

              {
                $eq: [
                  "$paymentStatus",
                  "Paid",
                ],
              },

              1,

              0,
            ],
          },
        },

        unpaidEmployees: {

          $sum: {

            $cond: [

              {
                $eq: [
                  "$paymentStatus",
                  "Unpaid",
                ],
              },

              1,

              0,
            ],
          },
        },

        totalPaidAmount: {

          $sum: {

            $cond: [

              {
                $eq: [
                  "$paymentStatus",
                  "Paid",
                ],
              },

              "$netSalary",

              0,
            ],
          },
        },

        totalPendingAmount: {

          $sum: {

            $cond: [

              {
                $eq: [
                  "$paymentStatus",
                  "Unpaid",
                ],
              },

              "$netSalary",

              0,
            ],
          },
        },
      },
    },

    {
      $project: {

        _id: 0,
      },
    },
  ]);

  return {

    month,

    totalPayrolls:
      summary?.totalPayrolls || 0,

    totalSalary:
      summary?.totalSalary || 0,

    totalGrossSalary:
      summary?.totalGrossSalary || 0,

    totalDeductions:
      summary?.totalDeductions || 0,

    paidEmployees:
      summary?.paidEmployees || 0,

    unpaidEmployees:
      summary?.unpaidEmployees || 0,

    totalPaidAmount:
      summary?.totalPaidAmount || 0,

    totalPendingAmount:
      summary?.totalPendingAmount || 0,

    paymentPercentage: calculatePercentage(

      summary?.paidEmployees || 0,

      summary?.totalPayrolls || 0
    ),
  };
};

// ========================================
// RECENT ACTIVITIES
// ========================================

const getRecentActivities = async (
  role
) => {

  const [

    employees,

    leaves,

    attendance,

    payrolls,

    departments,

  ] = await Promise.all([

    Employee.find({

      isDeleted: false,

    })

      .select("name employeeId createdAt")

      .sort({ createdAt: -1 })

      .limit(5)

      .lean(),

    Leave.find()

      .select(
        "employee employeeId status updatedAt"
      )

      .populate(
        "employee",
        "name"
      )

      .sort({ updatedAt: -1 })

      .limit(5)

      .lean(),

    Attendance.find({

      checkIn: {
        $ne: null,
      },

    })

      .select(
        "employee employeeId checkIn " +
        "checkOut updatedAt"
      )

      .populate(
        "employee",
        "name"
      )

      .sort({ updatedAt: -1 })

      .limit(5)

      .lean(),

    role === "admin"

      ? Payroll.find({

          isTrainingRecord: true,

          paymentStatus: "Paid",

        })

          .select(
            "employeeName employeeId paymentDate"
          )

          .sort({ paymentDate: -1 })

          .limit(5)

          .lean()

      : Promise.resolve([]),

    Department.find({

      isDeleted: false,

    })

      .select(
        "name departmentId createdAt"
      )

      .sort({ createdAt: -1 })

      .limit(5)

      .lean(),
  ]);

  const activities = [];

  // Employee activities

  for (const employee of employees) {

    activities.push({

      id: `employee-${employee._id}`,

      type: "employee",

      title: "New Employee Added",

      message:
        `${employee.name} was added to TeamDesk`,

      timestamp: employee.createdAt,
    });
  }

  // Leave activities

  for (const leave of leaves) {

    const name =
      leave.employee?.name ||
      leave.employeeId;

    const title =
      leave.status === "Pending"
        ? "Leave Application Submitted"
        : `Leave ${leave.status}`;

    activities.push({

      id: `leave-${leave._id}`,

      type: "leave",

      title,

      message:
        `${name} - ${leave.status}`,

      timestamp: leave.updatedAt,
    });
  }

  // Attendance activities

  for (const item of attendance) {

    const name =
      item.employee?.name ||
      item.employeeId;

    activities.push({

      id: `attendance-${item._id}`,

      type: "attendance",

      title: item.checkOut
        ? "Employee Checked Out"
        : "Employee Checked In",

      message: item.checkOut
        ? `${name} completed the shift`
        : `${name} started the shift`,

      timestamp:
        item.checkOut || item.checkIn,
    });
  }

  // Payroll activities

  for (const payroll of payrolls) {

    activities.push({

      id: `payroll-${payroll._id}`,

      type: "payroll",

      title: "Demo Payroll Processed",

      message:
        `${payroll.employeeName} payroll marked as paid`,

      timestamp: payroll.paymentDate,
    });
  }

  // Department activities

  for (const department of departments) {

    activities.push({

      id: `department-${department._id}`,

      type: "department",

      title: "Department Created",

      message:
        `${department.name} department added`,

      timestamp: department.createdAt,
    });
  }

  // Latest activities first

  return activities

    .filter((activity) => activity.timestamp)

    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() -
        new Date(a.timestamp).getTime()
    )

    .slice(0, 10);
};

// ========================================
// COMPLETE DASHBOARD OVERVIEW
// GET /api/dashboard
// ========================================

const getDashboardOverview = async (
  req,
  res,
  next
) => {

  try {

    const today = getIndianDate();

    const [

      employeeStats,

      attendanceStats,

      attendanceChart,

      departmentChart,

      recentEmployees,

      leaveStats,

      pendingLeaves,

      recentActivities,

      payrollSummary,

    ] = await Promise.all([

      getEmployeeStatistics(today),

      getTodayAttendanceStats(today),

      getAttendanceChart(today),

      getDepartmentChart(today),

      getRecentEmployees(today),

      getLeaveStatistics(today),

      getPendingLeaves(),

      getRecentActivities(req.user.role),

      req.user.role === "admin"

        ? getPayrollSummary(today)

        : Promise.resolve(null),
    ]);

    const dashboard = {

      date: today,

      employeeStats,

      attendanceStats,

      attendanceChart,

      departmentChart,

      recentEmployees,

      leaveStats,

      pendingLeaves,

      recentActivities,
    };

    // Only admin receives payroll information

    if (req.user.role === "admin") {

      dashboard.payrollSummary =
        payrollSummary;
    }

    return res.status(200).json({

      success: true,

      message:
        "Dashboard fetched successfully",

      dashboard,
    });

  } catch (error) {

    next(error);
  }
};

// ========================================
// DASHBOARD STATISTICS API
// GET /api/dashboard/stats
// ========================================

const getDashboardStats = async (
  req,
  res,
  next
) => {

  try {

    const today = getIndianDate();

    const [

      employeeStats,

      attendanceStats,

      leaveStats,

    ] = await Promise.all([

      getEmployeeStatistics(today),

      getTodayAttendanceStats(today),

      getLeaveStatistics(today),
    ]);

    return res.status(200).json({

      success: true,

      date: today,

      employeeStats,

      attendanceStats,

      leaveStats,
    });

  } catch (error) {

    next(error);
  }
};

// ========================================
// DASHBOARD CHARTS API
// GET /api/dashboard/charts
// ========================================

const getDashboardCharts = async (
  req,
  res,
  next
) => {

  try {

    const today = getIndianDate();

    const [

      attendanceChart,

      departmentChart,

    ] = await Promise.all([

      getAttendanceChart(today),

      getDepartmentChart(today),
    ]);

    return res.status(200).json({

      success: true,

      message:
        "Dashboard charts fetched successfully",

      attendanceChart,

      departmentChart,
    });

  } catch (error) {

    next(error);
  }
};

// ========================================
// DASHBOARD ACTIVITIES API
// GET /api/dashboard/activities
// ========================================

const getDashboardActivities = async (
  req,
  res,
  next
) => {

  try {

    const activities =
      await getRecentActivities(
        req.user.role
      );

    return res.status(200).json({

      success: true,

      message:
        "Recent activities fetched successfully",

      count: activities.length,

      activities,
    });

  } catch (error) {

    next(error);
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {

  getDashboardOverview,

  getDashboardStats,

  getDashboardCharts,

  getDashboardActivities,
};