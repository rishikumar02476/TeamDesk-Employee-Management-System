const Payroll = require("../models/Payroll");

const Employee = require("../models/Employee");

const Leave = require("../models/Leave");

const {
  getIndianDate,
} = require("../utils/attendanceUtils");

const {
  isValidPayrollMonth,
  getMonthDetails,
  calculateEligibleDays,
  calculateSalary,
} = require("../utils/payrollUtils");

// ========================================
// CUSTOM PAYROLL ERROR
// ========================================

const createPayrollError = (
  statusCode,
  message
) => {

  const error = new Error(message);

  error.statusCode = statusCode;

  error.isPayrollError = true;

  return error;
};

// ========================================
// HANDLE PAYROLL ERRORS
// ========================================

const handlePayrollError = (
  error,
  res,
  next
) => {

  if (error.isPayrollError) {

    return res.status(error.statusCode).json({

      success: false,

      message: error.message,
    });
  }

  if (error.code === 11000) {

    return res.status(409).json({

      success: false,

      message:
        "Payroll already exists for this employee and month",
    });
  }

  if (error.name === "ValidationError") {

    const errors = Object.values(
      error.errors
    ).map((item) => item.message);

    return res.status(400).json({

      success: false,

      message: "Payroll validation failed",

      errors,
    });
  }

  next(error);
};

// ========================================
// VALIDATE MONGODB ID
// ========================================

const isValidId = (id) => {

  return /^[a-fA-F0-9]{24}$/.test(id);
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

    throw createPayrollError(
      400,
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
// PAYROLL FILTER HELPER
// ========================================

const buildPayrollFilter = (query) => {

  const {

    month = "",

    search = "",

    department = "",

    paymentStatus = "",

  } = query;

  if (
    [
      month,
      search,
      department,
      paymentStatus,
    ].some((value) => typeof value !== "string")
  ) {

    throw createPayrollError(
      400,
      "Invalid query parameters"
    );
  }

  const filter = {
    isTrainingRecord: true,
  };

  // Month filter

  if (month) {

    if (!isValidPayrollMonth(month)) {

      throw createPayrollError(
        400,
        "Invalid payroll month"
      );
    }

    filter.month = month;
  }

  // Search validation

  if (
    search.length > 100 ||
    department.length > 100
  ) {

    throw createPayrollError(
      400,
      "Search or department is too long"
    );
  }

  // Search employees

  if (search.trim()) {

    const searchRegex = new RegExp(
      escapeRegex(search.trim()),
      "i"
    );

    filter.$or = [

      {
        employeeName: searchRegex,
      },

      {
        employeeId: searchRegex,
      },

      {
        designation: searchRegex,
      },
    ];
  }

  // Department filter

  if (department.trim()) {

    filter.department = department.trim();
  }

  // Payment status filter

  if (paymentStatus) {

    if (
      !["Paid", "Unpaid"].includes(
        paymentStatus
      )
    ) {

      throw createPayrollError(
        400,
        "Payment status must be Paid or Unpaid"
      );
    }

    filter.paymentStatus = paymentStatus;
  }

  return filter;
};

// ========================================
// BUILD EMPLOYEE SALARY BREAKDOWN
// ========================================

const buildSalaryBreakdown = async (
  employeeId,
  month
) => {

  // Validate employee ID

  if (
    typeof employeeId !== "string" ||
    !/^EMP\d{3,}$/i.test(employeeId.trim())
  ) {

    throw createPayrollError(
      400,
      "Invalid employee ID"
    );
  }

  // Validate payroll month

  if (!isValidPayrollMonth(month)) {

    throw createPayrollError(
      400,
      "Enter a current or past month in YYYY-MM format"
    );
  }

  // Find employee including salary

  const employee = await Employee.findOne({

    employeeId:
      employeeId.trim().toUpperCase(),

    isDeleted: false,

  }).select("+salary");

  if (!employee) {

    throw createPayrollError(
      404,
      "Employee not found"
    );
  }

  // Employee status validation

  if (
    !["Active", "On Leave"].includes(
      employee.status
    )
  ) {

    throw createPayrollError(
      409,
      "Payroll unavailable for this employee status"
    );
  }

  // Validate salary

  if (
    !Number.isSafeInteger(employee.salary) ||
    employee.salary < 0
  ) {

    throw createPayrollError(
      400,
      "Employee salary is invalid"
    );
  }

  // Get month information

  const {

    calendarDays,

    startDate,

    endDate,

  } = getMonthDetails(month);

  // Calculate eligible days

  const eligibleDays = calculateEligibleDays(
    employee.joiningDate,
    month
  );

  if (eligibleDays === 0) {

    throw createPayrollError(
      400,
      "Employee had not joined in selected month"
    );
  }

  const joiningDate = getIndianDate(
    employee.joiningDate
  );

  // Fetch approved unpaid leaves

  const unpaidLeaves = await Leave.find({

    employee: employee._id,

    leaveType: "Unpaid Leave",

    status: "Approved",

    startDate: {
      $lte: endDate,
    },

    endDate: {
      $gte: startDate,
    },

  }).select("leaveDates").lean();

  // Prevent duplicate leave dates

  const unpaidDates = new Set();

  for (const leave of unpaidLeaves) {

    for (const date of leave.leaveDates) {

      if (
        date >= startDate &&
        date <= endDate &&
        date >= joiningDate
      ) {

        unpaidDates.add(date);
      }
    }
  }

  const unpaidLeaveDays = unpaidDates.size;

  // Calculate final salary

  const salaryDetails = calculateSalary({

    monthlySalary: employee.salary,

    calendarDays,

    eligibleDays,

    unpaidLeaveDays,
  });

  return {

    employee: employee._id,

    employeeId: employee.employeeId,

    employeeName: employee.name,

    department: employee.department,

    designation: employee.designation,

    month,

    ...salaryDetails,
  };
};

// ========================================
// SALARY PREVIEW
// GET /api/payroll/preview/:employeeId
// ========================================

const previewSalary = async (
  req,
  res,
  next
) => {

  try {

    const { employeeId } = req.params;

    const {
      month = getIndianDate().slice(0, 7),
    } = req.query;

    const salaryDetails =
      await buildSalaryBreakdown(
        employeeId,
        month
      );

    const existingPayroll =
      await Payroll.findOne({

        employee: salaryDetails.employee,

        month,

      }).select("paymentStatus");

    return res.status(200).json({

      success: true,

      message: "Salary calculated successfully",

      companyName:
        "VividNex Innovations Private Limited",

      isTrainingRecord: true,

      alreadyGenerated:
        Boolean(existingPayroll),

      paymentStatus:
        existingPayroll?.paymentStatus ||
        "Not Generated",

      salaryDetails,
    });

  } catch (error) {

    return handlePayrollError(
      error,
      res,
      next
    );
  }
};

// ========================================
// GENERATE MONTHLY PAYROLL
// POST /api/payroll/generate
// ========================================

const generatePayroll = async (
  req,
  res,
  next
) => {

  try {

    const {

      employeeId,

      month,

      remarks = "",

    } = req.body || {};

    if (!employeeId || !month) {

      return res.status(400).json({

        success: false,

        message:
          "Employee ID and month are required",
      });
    }

    if (
      typeof remarks !== "string" ||
      remarks.trim().length > 500
    ) {

      return res.status(400).json({

        success: false,

        message: "Invalid payroll remarks",
      });
    }

    const salaryDetails =
      await buildSalaryBreakdown(
        employeeId,
        month
      );

    // Prevent duplicate payroll

    const existingPayroll =
      await Payroll.findOne({

        employee: salaryDetails.employee,

        month,
      });

    if (existingPayroll) {

      return res.status(409).json({

        success: false,

        message:
          "Payroll already generated for this month",
      });
    }

    const payroll = await Payroll.create({

      ...salaryDetails,

      companyName:
        "VividNex Innovations Private Limited",

      companyLocation:
        "Pune, Maharashtra, India",

      paymentStatus: "Unpaid",

      generatedBy: req.user._id,

      remarks: remarks.trim(),

      isTrainingRecord: true,
    });

    return res.status(201).json({

      success: true,

      message: "Payroll generated successfully",

      payroll,
    });

  } catch (error) {

    return handlePayrollError(
      error,
      res,
      next
    );
  }
};

// ========================================
// GET ALL PAYROLLS
// GET /api/payroll
// ========================================

const getAllPayrolls = async (
  req,
  res,
  next
) => {

  try {

    const filter = buildPayrollFilter(
      req.query
    );

    const {

      pageNumber,

      limitNumber,

      skip,

    } = getPagination(req.query);

    const {

      sortBy = "createdAt",

      order = "desc",

    } = req.query;

    // Allowed sorting fields

    const allowedSortFields = [

      "employeeName",

      "employeeId",

      "department",

      "month",

      "grossSalary",

      "netSalary",

      "paymentStatus",

      "paymentDate",

      "createdAt",
    ];

    if (!allowedSortFields.includes(sortBy)) {

      return res.status(400).json({

        success: false,

        message: "Invalid sorting field",
      });
    }

    if (!["asc", "desc"].includes(order)) {

      return res.status(400).json({

        success: false,

        message: "Order must be asc or desc",
      });
    }

    const sortOrder =
      order === "asc" ? 1 : -1;

    // Fetch payroll records

    const [
      payrolls,
      totalRecords,
    ] = await Promise.all([

      Payroll.find(filter)

        .select("-__v")

        .populate(
          "generatedBy",
          "name role"
        )

        .populate(
          "paidBy",
          "name role"
        )

        .sort({
          [sortBy]: sortOrder,
          _id: sortOrder,
        })

        .skip(skip)

        .limit(limitNumber)

        .lean(),

      Payroll.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(
      totalRecords / limitNumber
    );

    return res.status(200).json({

      success: true,

      message: "Payrolls fetched successfully",

      count: payrolls.length,

      pagination: {

        totalRecords,

        totalPages,

        currentPage: pageNumber,

        limit: limitNumber,

        hasNextPage:
          pageNumber < totalPages,

        hasPreviousPage:
          pageNumber > 1 && totalPages > 0,
      },

      payrolls,
    });

  } catch (error) {

    return handlePayrollError(
      error,
      res,
      next
    );
  }
};

// ========================================
// GET SINGLE PAYROLL
// GET /api/payroll/:id
// ========================================

const getSinglePayroll = async (
  req,
  res,
  next
) => {

  try {

    const { id } = req.params;

    if (!isValidId(id)) {

      return res.status(400).json({

        success: false,

        message: "Invalid payroll ID",
      });
    }

    const filter = {

      _id: id,

      isTrainingRecord: true,
    };

    // Employee can view only own payroll

    if (req.user.role === "employee") {

      const employee = await Employee.findOne({

        user: req.user._id,

        isDeleted: false,

      }).select("_id");

      if (!employee) {

        return res.status(404).json({

          success: false,

          message:
            "Employee account is not linked",
        });
      }

      filter.employee = employee._id;
    }

    const payroll = await Payroll.findOne(
      filter
    );

    if (!payroll) {

      return res.status(404).json({

        success: false,

        message: "Payroll not found",
      });
    }

    const result = payroll.toJSON();

    if (req.user.role === "employee") {

      delete result.generatedBy;

      delete result.paidBy;

      delete result.remarks;

      delete result.transactionId;
    }

    return res.status(200).json({

      success: true,

      message:
        "Payroll details fetched successfully",

      payroll: result,
    });

  } catch (error) {

    return handlePayrollError(
      error,
      res,
      next
    );
  }
};

// ========================================
// MARK SALARY AS PAID
// PATCH /api/payroll/:id/pay
// ADMIN ONLY
// ========================================

const markSalaryPaid = async (
  req,
  res,
  next
) => {

  try {

    const { id } = req.params;

    const {

      paymentMethod,

    } = req.body || {};

    // Payroll ID validation

    if (!isValidId(id)) {

      return res.status(400).json({

        success: false,

        message: "Invalid payroll ID",
      });
    }

    // Payment method validation

    const allowedMethods = [

      "Bank Transfer",

      "Cash",

      "UPI",

      "Cheque",
    ];

    if (
      !allowedMethods.includes(paymentMethod)
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Please select a valid payment method",
      });
    }

    // Find payroll

    const payroll = await Payroll.findOne({

      _id: id,

      isTrainingRecord: true,
    });

    if (!payroll) {

      return res.status(404).json({

        success: false,

        message: "Payroll not found",
      });
    }

    // Prevent duplicate payment

    if (payroll.paymentStatus === "Paid") {

      return res.status(409).json({

        success: false,

        message:
          "Salary already marked as paid",
      });
    }

    if (payroll.netSalary <= 0) {

      return res.status(400).json({

        success: false,

        message:
          "Net salary must be greater than zero",
      });
    }

    // Generate unique demo transaction reference

    const transactionId =
      `DEMO-TXN-${payroll._id.toString().toUpperCase()}`;

    // Atomic payment status update

    const updatedPayroll =
      await Payroll.findOneAndUpdate(

        {
          _id: id,

          isTrainingRecord: true,

          paymentStatus: "Unpaid",

          __v: payroll.__v,
        },

        {
          $set: {

            paymentStatus: "Paid",

            paymentDate: new Date(),

            paymentMethod,

            transactionId,

            paidBy: req.user._id,
          },

          $inc: {
            __v: 1,
          },
        },

        {
          returnDocument: "after",

          runValidators: true,
        }
      );

    if (!updatedPayroll) {

      return res.status(409).json({

        success: false,

        message:
          "Payroll already processed or changed. Refresh and retry",
      });
    }

    return res.status(200).json({

      success: true,

      message:
        "Demo salary marked as paid successfully",

      isTrainingRecord: true,

      payment: {

        payrollId: updatedPayroll._id,

        employeeId:
          updatedPayroll.employeeId,

        employeeName:
          updatedPayroll.employeeName,

        month: updatedPayroll.month,

        netSalary: updatedPayroll.netSalary,

        paymentStatus:
          updatedPayroll.paymentStatus,

        paymentDate:
          updatedPayroll.paymentDate,

        paymentMethod:
          updatedPayroll.paymentMethod,

        transactionId:
          updatedPayroll.transactionId,

        paidBy: updatedPayroll.paidBy,
      },
    });

  } catch (error) {

    return handlePayrollError(
      error,
      res,
      next
    );
  }
};

// ========================================
// RECALCULATE UNPAID PAYROLL
// PATCH /api/payroll/:id/recalculate
// ========================================

const recalculatePayroll = async (
  req,
  res,
  next
) => {

  try {

    const { id } = req.params;

    if (!isValidId(id)) {

      return res.status(400).json({

        success: false,

        message: "Invalid payroll ID",
      });
    }

    const payroll = await Payroll.findOne({

      _id: id,

      isTrainingRecord: true,
    });

    if (!payroll) {

      return res.status(404).json({

        success: false,

        message: "Payroll not found",
      });
    }

    // Paid payroll cannot be changed

    if (payroll.paymentStatus === "Paid") {

      return res.status(409).json({

        success: false,

        message:
          "Paid payroll cannot be recalculated",
      });
    }

    const previousNetSalary =
      payroll.netSalary;

    // Fetch latest salary details

    const salaryDetails =
      await buildSalaryBreakdown(

        payroll.employeeId,

        payroll.month
      );

    if (
      salaryDetails.employee.toString() !==
      payroll.employee.toString()
    ) {

      return res.status(409).json({

        success: false,

        message: "Employee reference mismatch",
      });
    }

    // Recalculate unpaid salary

    const updatedPayroll =
      await Payroll.findOneAndUpdate(

        {
          _id: id,

          isTrainingRecord: true,

          paymentStatus: "Unpaid",

          __v: payroll.__v,
        },

        {
          $set: {

            ...salaryDetails,
          },

          $inc: {
            __v: 1,
          },
        },

        {
          returnDocument: "after",

          runValidators: true,
        }
      );

    if (!updatedPayroll) {

      return res.status(409).json({

        success: false,

        message:
          "Payroll changed. Please refresh and retry",
      });
    }

    return res.status(200).json({

      success: true,

      message:
        "Payroll recalculated successfully",

      previousNetSalary,

      updatedNetSalary:
        updatedPayroll.netSalary,

      difference:
        updatedPayroll.netSalary -
        previousNetSalary,

      payroll: updatedPayroll,
    });

  } catch (error) {

    return handlePayrollError(
      error,
      res,
      next
    );
  }
};

// ========================================
// GET PAYROLL STATISTICS
// GET /api/payroll/stats
// ========================================

const getPayrollStats = async (
  req,
  res,
  next
) => {

  try {

    const {

      month = getIndianDate().slice(0, 7),

      department = "",

    } = req.query;

    if (
      !isValidPayrollMonth(month) ||
      typeof department !== "string" ||
      department.length > 100
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid payroll month or department",
      });
    }

    const filter = {

      month,

      isTrainingRecord: true,
    };

    if (department.trim()) {

      filter.department = department.trim();
    }

    // MongoDB aggregation

    const [stats] = await Payroll.aggregate([

      {
        $match: filter,
      },

      {
        $group: {

          _id: null,

          totalPayrolls: {
            $sum: 1,
          },

          totalGrossSalary: {
            $sum: "$grossSalary",
          },

          totalNetSalary: {
            $sum: "$netSalary",
          },

          totalDeductions: {
            $sum: "$totalDeductions",
          },

          totalProvidentFund: {
            $sum: "$providentFund",
          },

          totalUnpaidLeaveDeduction: {
            $sum: "$unpaidLeaveDeduction",
          },

          totalJoiningDeduction: {
            $sum: "$joiningDeduction",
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

          averageSalary: {

            $avg: "$netSalary",
          },

          highestSalary: {

            $max: "$netSalary",
          },

          lowestSalary: {

            $min: "$netSalary",
          },
        },
      },

      {
        $project: {
          _id: 0,
        },
      },
    ]);

    const result = stats || {

      totalPayrolls: 0,

      totalGrossSalary: 0,

      totalNetSalary: 0,

      totalDeductions: 0,

      totalProvidentFund: 0,

      totalUnpaidLeaveDeduction: 0,

      totalJoiningDeduction: 0,

      paidEmployees: 0,

      unpaidEmployees: 0,

      totalPaidAmount: 0,

      totalPendingAmount: 0,

      averageSalary: 0,

      highestSalary: 0,

      lowestSalary: 0,
    };

    const paymentPercentage =
      result.totalPayrolls > 0
        ? Number(
            (
              (result.paidEmployees /
                result.totalPayrolls) *
              100
            ).toFixed(2)
          )
        : 0;

    return res.status(200).json({

      success: true,

      message:
        "Payroll statistics fetched successfully",

      month,

      stats: {

        ...result,

        averageSalary: Math.round(
          result.averageSalary
        ),

        paymentPercentage,
      },
    });

  } catch (error) {

    return handlePayrollError(
      error,
      res,
      next
    );
  }
};

// ========================================
// GET PAYMENT HISTORY
// GET /api/payroll/history
// ========================================

const getPaymentHistory = async (
  req,
  res,
  next
) => {

  try {

    const {

      pageNumber,

      limitNumber,

      skip,

    } = getPagination(req.query);

    const {

      month = "",

      employeeId = "",

    } = req.query;

    if (
      typeof month !== "string" ||
      typeof employeeId !== "string"
    ) {

      return res.status(400).json({

        success: false,

        message: "Invalid query parameters",
      });
    }

    const filter = {

      paymentStatus: "Paid",

      isTrainingRecord: true,
    };

    // Month filter

    if (month) {

      if (!isValidPayrollMonth(month)) {

        return res.status(400).json({

          success: false,

          message: "Invalid payroll month",
        });
      }

      filter.month = month;
    }

    // Employee can view own history only

    if (req.user.role === "employee") {

      const employee = await Employee.findOne({

        user: req.user._id,

        isDeleted: false,

      }).select("_id");

      if (!employee) {

        return res.status(404).json({

          success: false,

          message:
            "Employee account is not linked",
        });
      }

      filter.employee = employee._id;

    } else if (employeeId) {

      if (
        !/^EMP\d{3,}$/i.test(
          employeeId.trim()
        )
      ) {

        return res.status(400).json({

          success: false,

          message: "Invalid employee ID",
        });
      }

      filter.employeeId =
        employeeId.trim().toUpperCase();
    }

    // Select required fields

    const selectedFields =
      req.user.role === "admin"

        ? "employeeId employeeName department " +
          "designation month netSalary " +
          "paymentStatus paymentDate paymentMethod " +
          "transactionId paidBy isTrainingRecord"

        : "employeeId employeeName department " +
          "designation month netSalary " +
          "paymentStatus paymentDate paymentMethod " +
          "isTrainingRecord";

    const historyQuery = Payroll.find(filter)

      .select(selectedFields)

      .sort({
        paymentDate: -1,
        _id: -1,
      })

      .skip(skip)

      .limit(limitNumber);

    if (req.user.role === "admin") {

      historyQuery.populate(
        "paidBy",
        "name role"
      );
    }

    const [
      payments,
      totalRecords,
    ] = await Promise.all([

      historyQuery.lean(),

      Payroll.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(
      totalRecords / limitNumber
    );

    return res.status(200).json({

      success: true,

      message:
        "Payment history fetched successfully",

      count: payments.length,

      pagination: {

        totalRecords,

        totalPages,

        currentPage: pageNumber,

        limit: limitNumber,

        hasNextPage:
          pageNumber < totalPages,

        hasPreviousPage:
          pageNumber > 1 && totalPages > 0,
      },

      payments,
    });

  } catch (error) {

    return handlePayrollError(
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

  previewSalary,

  generatePayroll,

  getAllPayrolls,

  getSinglePayroll,

  markSalaryPaid,

  recalculatePayroll,

  getPayrollStats,

  getPaymentHistory,
};