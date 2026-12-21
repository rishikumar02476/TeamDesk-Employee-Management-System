const express = require("express");

const router = express.Router();

const {

  checkIn,

  checkOut,

  getTodayAttendance,

} = require("../controllers/attendanceController");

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

const {

  protect,

  authorizeRoles,

} = require("../middleware/authMiddleware");

router.use(protect);

router.use(
  authorizeRoles("admin", "hr", "employee")
);

router.post(
  "/check-in",
  checkIn
);

router.post(
  "/check-out",
  checkOut
);

router.get(
  "/today",
  getTodayAttendance
);

router.get(
  "/",

  authorizeRoles("admin", "hr"),

  getAllAttendance
);

router.get(
  "/stats",

  authorizeRoles("admin", "hr"),

  getAttendanceStats
);

router.get(
  "/late",

  authorizeRoles("admin", "hr"),

  getLateArrivals
);

router.get(
  "/absent",

  authorizeRoles("admin", "hr"),

  getAbsentEmployees
);

router.get(
  "/history/:employeeId",

  getEmployeeAttendanceHistory
);

router.get(
  "/monthly/:employeeId",

  getMonthlyAttendance
);

module.exports = router;