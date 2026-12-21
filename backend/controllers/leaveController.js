const mongoose = require("mongoose");

const Leave = require("../models/Leave");

const Employee = require("../models/Employee");

const Attendance = require("../models/Attendance");

const {
  getIndianDate,
} = require("../utils/attendanceUtils");

const {
  LEAVE_POLICY,
  isValidDate,
  calculateLeaveDates,
  calculateLeaveBalance,
} = require("../utils/leaveUtils");

const createError = (statusCode, message) => {

  const error = new Error(message);

  error.statusCode = statusCode;

  error.isLeaveError = true;

  return error;
};

const handleLeaveError = (error, res, next) => {

  if (error.isLeaveError) {

    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.code === 11000) {

    return res.status(409).json({
      success: false,

      message:
        "Attendance or leave record already exists",
    });
  }

  if (error.name === "ValidationError") {

    const errors = Object.values(
      error.errors
    ).map((item) => item.message);

    return res.status(400).json({

      success: false,

      message: "Leave validation failed",

      errors,
    });
  }

  next(error);
};

const findEmployee = async (
  user,
  employeeId
) => {

  const filter = {
    isDeleted: false,
  };

  if (user.role === "employee") {

    filter.user = user._id;

  } else {

    if (
      typeof employeeId !== "string" ||
      !/^EMP\d{3,}$/i.test(employeeId.trim())
    ) {
      throw createError(
        400,
        "Valid employee ID is required"
      );
    }

    filter.employeeId =
      employeeId.trim().toUpperCase();
  }

  const employee = await Employee.findOne(filter);

  if (!employee) {

    throw createError(
      404,
      "Employee not found or account is not linked"
    );
  }

  return employee;
};

const lockEmployee = async (
  employeeId,
  session
) => {

  const employee =
    await Employee.findOneAndUpdate(

      {
        _id: employeeId,
        isDeleted: false,
      },

      {
        $inc: {
          __v: 1,
        },
      },

      {
        session,
        returnDocument: "after",
        timestamps: false,
      }
    );

  if (!employee) {

    throw createError(
      404,
      "Employee not found"
    );
  }

  return employee;
};

const getLeaveUsage = async (
  employee,
  year,
  session = null
) => {

  const query = Leave.find({

    employee,

    year,

    status: {
      $in: ["Pending", "Approved"],
    },
  }).select("leaveType totalDays status");

  if (session) {
    query.session(session);
  }

  const leaves = await query.lean();

  const usage = {};

  for (const type of Object.keys(LEAVE_POLICY)) {

    usage[type] = {
      approved: 0,
      pending: 0,
    };
  }

  for (const leave of leaves) {

    if (leave.status === "Approved") {

      usage[leave.leaveType].approved +=
        leave.totalDays;
    }

    if (leave.status === "Pending") {

      usage[leave.leaveType].pending +=
        leave.totalDays;
    }
  }

  return usage;
};

const applyLeave = async (req, res, next) => {

  try {

    const {

      employeeId,

      leaveType,

      startDate,

      endDate,

      reason,

    } = req.body || {};

    if (
      typeof leaveType !== "string" ||
      !Object.keys(LEAVE_POLICY).includes(
        leaveType
      )
    ) {

      return res.status(400).json({

        success: false,

        message: "Invalid leave type",
      });
    }

    if (
      !isValidDate(startDate) ||
      !isValidDate(endDate)
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Enter dates in YYYY-MM-DD format",
      });
    }

    if (startDate > endDate) {

      return res.status(400).json({

        success: false,

        message:
          "Start date cannot exceed end date",
      });
    }

    if (startDate < getIndianDate()) {

      return res.status(400).json({

        success: false,

        message:
          "Cannot apply leave for a past date",
      });
    }

    if (
      startDate.slice(0, 4) !==
      endDate.slice(0, 4)
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Apply separately for different calendar years",
      });
    }

    if (
      typeof reason !== "string" ||
      reason.trim().length < 5 ||
      reason.trim().length > 1000
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Leave reason must contain 5 to 1000 characters",
      });
    }

    const selectedEmployee = await findEmployee(
      req.user,
      employeeId
    );

    const leaveDates = calculateLeaveDates(
      startDate,
      endDate
    );

    const totalDays = leaveDates.length;

    if (totalDays === 0) {

      return res.status(400).json({

        success: false,

        message:
          "Selected dates contain only weekends",
      });
    }

    const year = Number(
      startDate.slice(0, 4)
    );

    const leave =
      await mongoose.connection.transaction(

        async (session) => {

          const employee = await lockEmployee(
            selectedEmployee._id,
            session
          );

          if (employee.status !== "Active") {

            throw createError(
              403,
              "Only active employees can apply for leave"
            );
          }

          if (
            startDate <
            getIndianDate(employee.joiningDate)
          ) {

            throw createError(
              400,
              "Leave cannot start before joining date"
            );
          }

          const existingLeave =
            await Leave.findOne({

              employee: employee._id,

              status: {
                $in: ["Pending", "Approved"],
              },

              leaveDates: {
                $in: leaveDates,
              },

            }).session(session);

          if (existingLeave) {

            throw createError(
              409,
              "Leave already exists for selected dates"
            );
          }

          const attendance =
            await Attendance.findOne({

              employee: employee._id,

              date: {
                $in: leaveDates,
              },

            }).session(session);

          if (attendance) {

            throw createError(
              409,
              "Attendance exists for a selected date"
            );
          }

          const usage = await getLeaveUsage(
            employee._id,
            year,
            session
          );

          const balance = calculateLeaveBalance(

            leaveType,

            usage[leaveType].approved,

            usage[leaveType].pending
          );

          if (
            balance.availableToApply !== null &&
            totalDays > balance.availableToApply
          ) {

            throw createError(
              400,
              "Insufficient leave balance"
            );
          }

          const newLeave = new Leave({

            employee: employee._id,

            employeeId: employee.employeeId,

            leaveType,

            startDate,

            endDate,

            year,

            leaveDates,

            totalDays,

            reason: reason.trim(),

            status: "Pending",

            appliedBy: req.user._id,
          });

          await newLeave.save({
            session,
          });

          return newLeave;
        }
      );

    return res.status(201).json({

      success: true,

      message: "Leave applied successfully",

      leave,
    });

  } catch (error) {

    return handleLeaveError(error, res, next);
  }
};

const getAllLeaves = async (req, res, next) => {

  try {

    const {

      status = "",

      leaveType = "",

      employeeId = "",

      page = "1",

      limit = "10",

    } = req.query;

    if (
      [status, leaveType, employeeId, page, limit]
        .some((value) => typeof value !== "string")
    ) {

      return res.status(400).json({

        success: false,

        message: "Invalid query parameters",
      });
    }

    if (
      !/^[1-9]\d*$/.test(page) ||
      !/^[1-9]\d*$/.test(limit) ||
      Number(page) > 100000 ||
      Number(limit) > 100
    ) {

      return res.status(400).json({

        success: false,

        message: "Invalid pagination",
      });
    }

    const pageNumber = Number(page);

    const limitNumber = Number(limit);

    const skip =
      (pageNumber - 1) * limitNumber;

    const filter = {};

    if (req.user.role === "employee") {

      const employee = await findEmployee(
        req.user
      );

      filter.employee = employee._id;

    } else if (employeeId) {

      filter.employeeId =
        employeeId.trim().toUpperCase();
    }

    if (status) {

      if (
        ![
          "Pending",
          "Approved",
          "Rejected",
          "Cancelled",
        ].includes(status)
      ) {

        return res.status(400).json({

          success: false,

          message: "Invalid leave status",
        });
      }

      filter.status = status;
    }

    if (leaveType) {

      if (
        !Object.keys(LEAVE_POLICY).includes(
          leaveType
        )
      ) {

        return res.status(400).json({

          success: false,

          message: "Invalid leave type",
        });
      }

      filter.leaveType = leaveType;
    }

    const [leaves, totalRecords] =
      await Promise.all([

        Leave.find(filter)

          .select("-__v")

          .populate(
            "employee",
            "employeeId name department designation profileImage"
          )

          .populate(
            "reviewedBy",
            "name role"
          )

          .sort({
            createdAt: -1,
            _id: -1,
          })

          .skip(skip)

          .limit(limitNumber)

          .lean(),

        Leave.countDocuments(filter),
      ]);

    return res.status(200).json({

      success: true,

      message: "Leaves fetched successfully",

      count: leaves.length,

      pagination: {

        totalRecords,

        totalPages: Math.ceil(
          totalRecords / limitNumber
        ),

        currentPage: pageNumber,

        limit: limitNumber,
      },

      leaves,
    });

  } catch (error) {

    return handleLeaveError(error, res, next);
  }
};

const reviewLeave = async (req, res, next) => {

  try {

    const { id } = req.params;

    const {
      status,
      remarks = "",
    } = req.body || {};

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {

      return res.status(400).json({

        success: false,

        message: "Invalid leave ID",
      });
    }

    if (
      !["Approved", "Rejected"].includes(status)
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Status must be Approved or Rejected",
      });
    }

    if (
      typeof remarks !== "string" ||
      remarks.trim().length > 500
    ) {

      return res.status(400).json({

        success: false,

        message: "Invalid review remarks",
      });
    }

    if (
      status === "Rejected" &&
      !remarks.trim()
    ) {

      return res.status(400).json({

        success: false,

        message: "Rejection reason is required",
      });
    }

    const result =
      await mongoose.connection.transaction(

        async (session) => {

          const leave = await Leave.findById(
            id
          ).session(session);

          if (!leave) {

            throw createError(
              404,
              "Leave application not found"
            );
          }

          if (leave.status !== "Pending") {

            throw createError(
              409,
              "Leave has already been processed"
            );
          }

          const employee = await lockEmployee(
            leave.employee,
            session
          );

          if (
            employee.user &&
            employee.user.toString() ===
              req.user._id.toString()
          ) {

            throw createError(
              403,
              "You cannot review your own leave"
            );
          }

          if (status === "Approved") {

            if (employee.status !== "Active") {

              throw createError(
                409,
                "Employee is not active"
              );
            }

            const existingAttendance =
              await Attendance.findOne({

                employee: employee._id,

                date: {
                  $in: leave.leaveDates,
                },

              }).session(session);

            if (existingAttendance) {

              throw createError(
                409,
                "Attendance already exists for selected leave dates"
              );
            }

            const usage = await getLeaveUsage(
              employee._id,
              leave.year,
              session
            );

            const allowed =
              LEAVE_POLICY[leave.leaveType];

            if (
              allowed !== null &&
              usage[leave.leaveType].approved +
                leave.totalDays >
                allowed
            ) {

              throw createError(
                409,
                "Insufficient leave balance"
              );
            }

            const attendanceRecords =
              leave.leaveDates.map((date) => ({

                employee: employee._id,

                employeeId: employee.employeeId,

                date,

                status: "On Leave",

                workMode: employee.workMode,

                checkIn: null,

                checkOut: null,

                workingMinutes: 0,

                overtimeMinutes: 0,

                isLate: false,

                lateMinutes: 0,

                remarks:
                  `Approved leave ${leave._id}`,
              }));

            await Attendance.insertMany(
              attendanceRecords,
              {
                session,
                ordered: true,
              }
            );
          }

          leave.status = status;

          leave.reviewedBy = req.user._id;

          leave.reviewedAt = new Date();

          leave.reviewRemarks = remarks.trim();

          await leave.save({
            session,
          });

          return leave;
        }
      );

    return res.status(200).json({

      success: true,

      message: `Leave ${status.toLowerCase()} successfully`,

      leave: result,
    });

  } catch (error) {

    return handleLeaveError(error, res, next);
  }
};

const cancelLeave = async (req, res, next) => {

  try {

    const { id } = req.params;

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {

      return res.status(400).json({

        success: false,

        message: "Invalid leave ID",
      });
    }

    const filter = {

      _id: id,

      status: "Pending",
    };

    if (req.user.role === "employee") {

      const employee = await findEmployee(
        req.user
      );

      filter.employee = employee._id;
    }

    const leave = await Leave.findOneAndUpdate(

      filter,

      {
        $set: {

          status: "Cancelled",

          cancelledBy: req.user._id,

          cancelledAt: new Date(),
        },
      },

      {
        returnDocument: "after",

        runValidators: true,
      }
    );

    if (!leave) {

      return res.status(404).json({

        success: false,

        message:
          "Pending leave not found or access unavailable",
      });
    }

    return res.status(200).json({

      success: true,

      message: "Leave cancelled successfully",

      leave,
    });

  } catch (error) {

    return handleLeaveError(error, res, next);
  }
};

const getLeaveBalance = async (
  req,
  res,
  next
) => {

  try {

    const {

      employeeId,

      year = getIndianDate().slice(0, 4),

    } = req.query;

    if (
      typeof year !== "string" ||
      !/^20\d{2}$/.test(year)
    ) {

      return res.status(400).json({

        success: false,

        message: "Invalid year",
      });
    }

    const employee = await findEmployee(
      req.user,
      employeeId
    );

    const usage = await getLeaveUsage(
      employee._id,
      Number(year)
    );

    const balances = {};

    for (const type of Object.keys(LEAVE_POLICY)) {

      balances[type] = calculateLeaveBalance(

        type,

        usage[type].approved,

        usage[type].pending
      );
    }

    return res.status(200).json({

      success: true,

      message:
        "Leave balance fetched successfully",

      employee: {

        employeeId: employee.employeeId,

        name: employee.name,

        department: employee.department,
      },

      year: Number(year),

      balances,
    });

  } catch (error) {

    return handleLeaveError(error, res, next);
  }
};

const getLeaveStats = async (
  req,
  res,
  next
) => {

  try {

    const today = getIndianDate();

    const {
      year = today.slice(0, 4),
    } = req.query;

    if (
      typeof year !== "string" ||
      !/^20\d{2}$/.test(year)
    ) {

      return res.status(400).json({

        success: false,

        message: "Invalid year",
      });
    }

    const selectedYear = Number(year);

    const [

      total,

      pending,

      approved,

      rejected,

      cancelled,

      onLeaveToday,

    ] = await Promise.all([

      Leave.countDocuments({
        year: selectedYear,
      }),

      Leave.countDocuments({
        year: selectedYear,
        status: "Pending",
      }),

      Leave.countDocuments({
        year: selectedYear,
        status: "Approved",
      }),

      Leave.countDocuments({
        year: selectedYear,
        status: "Rejected",
      }),

      Leave.countDocuments({
        year: selectedYear,
        status: "Cancelled",
      }),

      Leave.countDocuments({
        status: "Approved",
        leaveDates: today,
      }),
    ]);

    return res.status(200).json({

      success: true,

      message:
        "Leave statistics fetched successfully",

      year: selectedYear,

      stats: {

        totalApplications: total,

        pending,

        approved,

        rejected,

        cancelled,

        onLeaveToday,
      },
    });

  } catch (error) {

    return handleLeaveError(error, res, next);
  }
};

module.exports = {

  applyLeave,

  getAllLeaves,

  reviewLeave,

  cancelLeave,

  getLeaveBalance,

  getLeaveStats,
};