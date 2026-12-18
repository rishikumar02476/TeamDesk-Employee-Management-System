const express = require("express");

const router = express.Router();

// ========================================
// ATTENDANCE CONTROLLERS
// ========================================

const {

  checkIn,

  checkOut,

  getTodayAttendance,

} = require("../controllers/attendanceController");

// ========================================
// ATTENDANCE REPORT CONTROLLERS
// ========================================

const {

  getAllAttendance,

  getAttendanceStats,

  getEmployeeAttendanceHistory,

  getMonthlyAttendance,

  getLateArrivals,

  getAbsentEmployees,

} = require(
  "../controllers/attendanceReportController"
);

// ========================================
// AUTHENTICATION MIDDLEWARE
// ========================================

const {

  protect,

  authorizeRoles,

} = require("../middleware/authMiddleware");

// ========================================
// PROTECT ALL ATTENDANCE ROUTES
// ========================================

router.use(protect);

router.use(
  authorizeRoles("admin", "hr", "employee")
);

// ========================================
// EMPLOYEE CHECK-IN
// POST /api/attendance/check-in
// ========================================

router.post(
  "/check-in",
  checkIn
);

// ========================================
// EMPLOYEE CHECK-OUT
// POST /api/attendance/check-out
// ========================================

router.post(
  "/check-out",
  checkOut
);

// ========================================
// TODAY'S ATTENDANCE
// GET /api/attendance/today
// ========================================

router.get(
  "/today",
  getTodayAttendance
);

// ========================================
// GET ALL ATTENDANCE
// GET /api/attendance
// ========================================

router.get(
  "/",

  authorizeRoles("admin", "hr"),

  getAllAttendance
);

// ========================================
// ATTENDANCE STATISTICS
// GET /api/attendance/stats
// ========================================

router.get(
  "/stats",

  authorizeRoles("admin", "hr"),

  getAttendanceStats
);

// ========================================
// LATE ARRIVALS
// GET /api/attendance/late
// ========================================

router.get(
  "/late",

  authorizeRoles("admin", "hr"),

  getLateArrivals
);

// ========================================
// ABSENT EMPLOYEES
// GET /api/attendance/absent
// ========================================

router.get(
  "/absent",

  authorizeRoles("admin", "hr"),

  getAbsentEmployees
);

// ========================================
// EMPLOYEE ATTENDANCE HISTORY
// GET /api/attendance/history/:employeeId
// ========================================

router.get(
  "/history/:employeeId",

  getEmployeeAttendanceHistory
);

// ========================================
// MONTHLY ATTENDANCE REPORT
// GET /api/attendance/monthly/:employeeId
// ========================================

router.get(
  "/monthly/:employeeId",

  getMonthlyAttendance
);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;