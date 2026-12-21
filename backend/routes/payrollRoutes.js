const express = require("express");

const router = express.Router();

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

const {

  downloadPayslip,

} = require("../controllers/payslipController");

const {

  protect,

  authorizeRoles,

} = require("../middleware/authMiddleware");

router.use(protect);

router.get(
  "/preview/:employeeId",

  authorizeRoles("admin"),

  previewSalary
);

router.post(
  "/generate",

  authorizeRoles("admin"),

  generatePayroll
);

router.get(
  "/",

  authorizeRoles("admin"),

  getAllPayrolls
);

router.get(
  "/stats",

  authorizeRoles("admin"),

  getPayrollStats
);

router.get(
  "/history",

  authorizeRoles("admin", "employee"),

  getPaymentHistory
);

router.patch(
  "/:id/pay",

  authorizeRoles("admin"),

  markSalaryPaid
);

router.patch(
  "/:id/recalculate",

  authorizeRoles("admin"),

  recalculatePayroll
);

router.get(
  "/:id/payslip",

  authorizeRoles("admin", "employee"),

  downloadPayslip
);

router.get(
  "/:id",

  authorizeRoles("admin", "employee"),

  getSinglePayroll
);

module.exports = router;