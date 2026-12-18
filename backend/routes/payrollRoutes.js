const express = require("express");

const router = express.Router();

// ========================================
// IMPORT PAYROLL CONTROLLERS
// ========================================

const {

  previewSalary,

  generatePayroll,

  getAllPayrolls,

  getSinglePayroll,

  markSalaryPaid,

  recalculatePayroll,

  getPayrollStats,

  getPaymentHistory,

} = require("../controllers/payrollController");

// ========================================
// IMPORT PAYSLIP CONTROLLER
// ========================================

const {

  downloadPayslip,

} = require("../controllers/payslipController");

// ========================================
// IMPORT AUTHENTICATION MIDDLEWARE
// ========================================

const {

  protect,

  authorizeRoles,

} = require("../middleware/authMiddleware");

// ========================================
// PROTECT ALL PAYROLL ROUTES
// ========================================

router.use(protect);

// ========================================
// PREVIEW SALARY
// GET /api/payroll/preview/:employeeId
// ========================================

router.get(
  "/preview/:employeeId",

  authorizeRoles("admin"),

  previewSalary
);

// ========================================
// GENERATE PAYROLL
// POST /api/payroll/generate
// ========================================

router.post(
  "/generate",

  authorizeRoles("admin"),

  generatePayroll
);

// ========================================
// GET ALL PAYROLLS
// GET /api/payroll
// ========================================

router.get(
  "/",

  authorizeRoles("admin"),

  getAllPayrolls
);

// ========================================
// PAYROLL STATISTICS
// GET /api/payroll/stats
// ========================================

router.get(
  "/stats",

  authorizeRoles("admin"),

  getPayrollStats
);

// ========================================
// PAYMENT HISTORY
// GET /api/payroll/history
// ========================================

router.get(
  "/history",

  authorizeRoles("admin", "employee"),

  getPaymentHistory
);

// ========================================
// MARK SALARY AS PAID
// PATCH /api/payroll/:id/pay
// ========================================

router.patch(
  "/:id/pay",

  authorizeRoles("admin"),

  markSalaryPaid
);

// ========================================
// RECALCULATE PAYROLL
// PATCH /api/payroll/:id/recalculate
// ========================================

router.patch(
  "/:id/recalculate",

  authorizeRoles("admin"),

  recalculatePayroll
);

// ========================================
// DOWNLOAD PAYSLIP
// GET /api/payroll/:id/payslip
// ========================================

router.get(
  "/:id/payslip",

  authorizeRoles("admin", "employee"),

  downloadPayslip
);

// ========================================
// GET SINGLE PAYROLL
// GET /api/payroll/:id
// ========================================

router.get(
  "/:id",

  authorizeRoles("admin", "employee"),

  getSinglePayroll
);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;