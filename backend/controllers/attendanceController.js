const Attendance = require("../models/Attendance");

const Employee = require("../models/Employee");

const {

  ATTENDANCE_RULES,

  getIndianDate,

  formatIndianTime,

  calculateLateArrival,

  calculateWorkingMinutes,

  calculateOvertime,

  calculateAttendanceStatus,

  formatWorkingHours,

} = require("../utils/attendanceUtils");

// ========================================
// FIND AUTHORIZED EMPLOYEE
// ========================================

const findAuthorizedEmployee = async (
  user,
  employeeId
) => {

  // Employee can access only own attendance

  if (user.role === "employee") {

    return Employee.findOne({

      user: user._id,

      isDeleted: false,
    });
  }

  // Admin and HR can manage employees

  if (
    user.role === "admin" ||
    user.role === "hr"
  ) {

    if (
      typeof employeeId !== "string" ||
      !/^EMP[0-9]{3,}$/i.test(employeeId.trim())
    ) {
      return null;
    }

    return Employee.findOne({

      employeeId: employeeId.trim().toUpperCase(),

      isDeleted: false,
    });
  }

  return null;
};

// ========================================
// EMPLOYEE CHECK-IN
// POST /api/attendance/check-in
// ========================================

const checkIn = async (req, res, next) => {
  try {

    const { employeeId } = req.body || {};

    // Find employee

    const employee = await findAuthorizedEmployee(
      req.user,
      employeeId
    );

    if (!employee) {
      return res.status(404).json({

        success: false,

        message:
          "Employee not found or account is not linked",
      });
    }

    // Check employee status

    if (employee.status !== "Active") {
      return res.status(403).json({

        success: false,

        message:
          "Only active employees can check in",
      });
    }

    // Current server time

    const now = new Date();

    // Today's Indian date

    const today = getIndianDate(now);

    // Prevent check-in before joining

    const joiningDate = getIndianDate(
      employee.joiningDate
    );

    if (today < joiningDate) {
      return res.status(400).json({

        success: false,

        message:
          "Cannot check in before joining date",
      });
    }

    // Check existing attendance

    const existingAttendance =
      await Attendance.findOne({

        employee: employee._id,

        date: today,
      });

    if (existingAttendance) {
      return res.status(409).json({

        success: false,

        message:
          "Attendance already recorded for today",

        status: existingAttendance.status,
      });
    }

    // Check unfinished previous shift

    const openShift = await Attendance.findOne({

      employee: employee._id,

      status: "Checked In",
    });

    if (openShift) {
      return res.status(409).json({

        success: false,

        message:
          "Previous attendance is still open",

        date: openShift.date,
      });
    }

    // Calculate late arrival

    const {
      isLate,
      lateMinutes,
    } = calculateLateArrival(now);

    // Save attendance

    const attendance = await Attendance.create({

      employee: employee._id,

      employeeId: employee.employeeId,

      date: today,

      checkIn: now,

      checkOut: null,

      status: "Checked In",

      workMode: employee.workMode,

      isLate,

      lateMinutes,

      workingMinutes: 0,

      overtimeMinutes: 0,

      checkedInBy: req.user._id,
    });

    // Success response

    return res.status(201).json({

      success: true,

      message: "Check-in successful",

      attendance: {

        id: attendance._id,

        employeeId: employee.employeeId,

        employeeName: employee.name,

        department: employee.department,

        date: attendance.date,

        checkIn: formatIndianTime(
          attendance.checkIn
        ),

        status: attendance.status,

        workMode: attendance.workMode,

        isLate: attendance.isLate,

        lateMinutes: attendance.lateMinutes,
      },
    });

  } catch (error) {

    // Duplicate attendance

    if (error.code === 11000) {
      return res.status(409).json({

        success: false,

        message:
          "Attendance already exists or a shift is open",
      });
    }

    next(error);
  }
};

// ========================================
// EMPLOYEE CHECK-OUT
// POST /api/attendance/check-out
// ========================================

const checkOut = async (req, res, next) => {
  try {

    const { employeeId } = req.body || {};

    // Find employee

    const employee = await findAuthorizedEmployee(
      req.user,
      employeeId
    );

    if (!employee) {
      return res.status(404).json({

        success: false,

        message:
          "Employee not found or account is not linked",
      });
    }

    // Find open attendance

    const attendance = await Attendance.findOne({

      employee: employee._id,

      status: "Checked In",

      checkOut: null,
    });

    if (!attendance) {
      return res.status(409).json({

        success: false,

        message:
          "No active check-in found or already checked out",
      });
    }

    // Current server time

    const now = new Date();

    // Calculate working minutes

    const workingMinutes =
      calculateWorkingMinutes(
        attendance.checkIn,
        now
      );

    // Validate working duration

    if (
      workingMinutes < 0 ||
      workingMinutes >
        ATTENDANCE_RULES.MAX_SHIFT_MINUTES
    ) {
      return res.status(400).json({

        success: false,

        message:
          "Invalid shift duration. Contact HR for correction",
      });
    }

    // Calculate overtime

    const overtimeMinutes =
      calculateOvertime(workingMinutes);

    // Determine attendance status

    const attendanceStatus =
      calculateAttendanceStatus(
        workingMinutes
      );

    // Update attendance atomically

    const updatedAttendance =
      await Attendance.findOneAndUpdate(

        {
          _id: attendance._id,

          status: "Checked In",

          checkOut: null,
        },

        {
          $set: {

            checkOut: now,

            workingMinutes,

            overtimeMinutes,

            status: attendanceStatus,

            checkedOutBy: req.user._id,
          },
        },

        {
          returnDocument: "after",

          runValidators: true,
        }
      );

    if (!updatedAttendance) {
      return res.status(409).json({

        success: false,

        message: "Employee already checked out",
      });
    }

    // Success response

    return res.status(200).json({

      success: true,

      message: "Check-out successful",

      attendance: {

        employeeId: employee.employeeId,

        employeeName: employee.name,

        department: employee.department,

        date: updatedAttendance.date,

        checkIn: formatIndianTime(
          updatedAttendance.checkIn
        ),

        checkOut: formatIndianTime(
          updatedAttendance.checkOut
        ),

        workingMinutes,

        workingHours:
          formatWorkingHours(workingMinutes),

        overtimeMinutes,

        overtimeHours:
          formatWorkingHours(overtimeMinutes),

        status: updatedAttendance.status,

        isLate: updatedAttendance.isLate,

        lateMinutes:
          updatedAttendance.lateMinutes,
      },
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET TODAY'S EMPLOYEE ATTENDANCE
// GET /api/attendance/today
// ========================================

const getTodayAttendance = async (
  req,
  res,
  next
) => {
  try {

    const { employeeId } = req.query;

    const employee = await findAuthorizedEmployee(
      req.user,
      employeeId
    );

    if (!employee) {
      return res.status(404).json({

        success: false,

        message:
          "Employee not found or account is not linked",
      });
    }

    const now = new Date();

    const today = getIndianDate(now);

    // Get today's attendance

    const attendance = await Attendance.findOne({

      employee: employee._id,

      date: today,
    });

    // Attendance not recorded

    if (!attendance) {
      return res.status(200).json({

        success: true,

        message: "Attendance not recorded today",

        attendance: {

          employeeId: employee.employeeId,

          employeeName: employee.name,

          date: today,

          status: "Not Checked In",

          checkIn: null,

          checkOut: null,

          workingMinutes: 0,

          workingHours: "0h 0m",
        },
      });
    }

    // Calculate live working time

    let workingMinutes =
      attendance.workingMinutes;

    if (
      attendance.checkIn &&
      !attendance.checkOut &&
      attendance.status === "Checked In"
    ) {

      workingMinutes =
        calculateWorkingMinutes(
          attendance.checkIn,
          now
        );
    }

    const overtimeMinutes =
      calculateOvertime(workingMinutes);

    return res.status(200).json({

      success: true,

      message:
        "Today's attendance fetched successfully",

      attendance: {

        employeeId: employee.employeeId,

        employeeName: employee.name,

        department: employee.department,

        date: attendance.date,

        status: attendance.status,

        checkIn: formatIndianTime(
          attendance.checkIn
        ),

        checkOut: formatIndianTime(
          attendance.checkOut
        ),

        workingMinutes,

        workingHours:
          formatWorkingHours(workingMinutes),

        overtimeMinutes,

        overtimeHours:
          formatWorkingHours(overtimeMinutes),

        isLate: attendance.isLate,

        lateMinutes: attendance.lateMinutes,

        workMode: attendance.workMode,
      },
    });

  } catch (error) {
    next(error);
  }
};



module.exports = {

  checkIn,

  checkOut,

  getTodayAttendance,
};