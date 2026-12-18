const express = require("express");

const router = express.Router();

// ========================================
// IMPORT REPORT CONTROLLERS
// ========================================

const {

  getEmployeeReport,

  getAttendanceReport,

  getLeaveReport,

  getPayrollReport,

  getDepartmentReport,

} = require("../controllers/reportController");

// ========================================
// IMPORT EXCEL EXPORT CONTROLLERS
// ========================================

const {

  exportEmployeesExcel,

  exportAttendanceExcel,

  exportLeavesExcel,

  exportPayrollExcel,

  exportDepartmentsExcel,

} = require("../controllers/excelExportController");

// ========================================
// IMPORT AUTHENTICATION MIDDLEWARE
// ========================================

const {

  protect,

  authorizeRoles,

} = require("../middleware/authMiddleware");

// ========================================
// PROTECT ALL REPORT ROUTES
// ========================================

router.use(protect);

// ========================================
// EMPLOYEE REPORT
// ========================================

router.get(
  "/employees",

  authorizeRoles("admin", "hr"),

  getEmployeeReport
);

// ========================================
// ATTENDANCE REPORT
// ========================================

router.get(
  "/attendance",

  authorizeRoles("admin", "hr"),

  getAttendanceReport
);

// ========================================
// LEAVE REPORT
// ========================================

router.get(
  "/leaves",

  authorizeRoles("admin", "hr"),

  getLeaveReport
);

// ========================================
// PAYROLL REPORT
// ========================================

router.get(
  "/payroll",

  authorizeRoles("admin"),

  getPayrollReport
);

// ========================================
// DEPARTMENT REPORT
// ========================================

router.get(
  "/departments",

  authorizeRoles("admin", "hr"),

  getDepartmentReport
);

// ========================================
// EXPORT EMPLOYEE EXCEL
// ========================================

router.get(
  "/employees/export",

  authorizeRoles("admin", "hr"),

  exportEmployeesExcel
);

// ========================================
// EXPORT ATTENDANCE EXCEL
// ========================================

router.get(
  "/attendance/export",

  authorizeRoles("admin", "hr"),

  exportAttendanceExcel
);

// ========================================
// EXPORT LEAVE EXCEL
// ========================================

router.get(
  "/leaves/export",

  authorizeRoles("admin", "hr"),

  exportLeavesExcel
);

// ========================================
// EXPORT PAYROLL EXCEL
// ========================================

router.get(
  "/payroll/export",

  authorizeRoles("admin"),

  exportPayrollExcel
);

// ========================================
// EXPORT DEPARTMENT EXCEL
// ========================================

router.get(
  "/departments/export",

  authorizeRoles("admin", "hr"),

  exportDepartmentsExcel
);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;