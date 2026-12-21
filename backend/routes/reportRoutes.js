const express = require("express");

const router = express.Router();

const {

  getEmployeeReport,

  getAttendanceReport,

  getLeaveReport,

  getPayrollReport,

  getDepartmentReport,

} = require("../controllers/reportController");

const {

  exportEmployeesExcel,

  exportAttendanceExcel,

  exportLeavesExcel,

  exportPayrollExcel,

  exportDepartmentsExcel,

} = require("../controllers/excelExportController");

const {

  protect,

  authorizeRoles,

} = require("../middleware/authMiddleware");

router.use(protect);

router.get(
  "/employees",

  authorizeRoles("admin", "hr"),

  getEmployeeReport
);

router.get(
  "/attendance",

  authorizeRoles("admin", "hr"),

  getAttendanceReport
);

router.get(
  "/leaves",

  authorizeRoles("admin", "hr"),

  getLeaveReport
);

router.get(
  "/payroll",

  authorizeRoles("admin"),

  getPayrollReport
);

router.get(
  "/departments",

  authorizeRoles("admin", "hr"),

  getDepartmentReport
);

router.get(
  "/employees/export",

  authorizeRoles("admin", "hr"),

  exportEmployeesExcel
);

router.get(
  "/attendance/export",

  authorizeRoles("admin", "hr"),

  exportAttendanceExcel
);

router.get(
  "/leaves/export",

  authorizeRoles("admin", "hr"),

  exportLeavesExcel
);

router.get(
  "/payroll/export",

  authorizeRoles("admin"),

  exportPayrollExcel
);

router.get(
  "/departments/export",

  authorizeRoles("admin", "hr"),

  exportDepartmentsExcel
);

module.exports = router;