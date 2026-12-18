const express = require("express");

const router = express.Router();

// ========================================
// IMPORT EMPLOYEE CONTROLLERS
// ========================================

const {
  addEmployee,
} = require("../controllers/employeeController");

const {
  getAllEmployees,
  getSingleEmployee,
  getEmployeeStats,
} = require("../controllers/employeeQueryController");

const {
  updateEmployee,
  deleteEmployee,
  getDeletedEmployees,
  restoreEmployee,
} = require("../controllers/employeeActionController");

// ========================================
// IMPORT AUTHENTICATION MIDDLEWARE
// ========================================

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// ========================================
// PROTECT ALL EMPLOYEE ROUTES
// ========================================

router.use(protect);

// ========================================
// ADD EMPLOYEE
// POST /api/employees
// ========================================

router.post(
  "/",
  authorizeRoles("admin", "hr"),
  addEmployee
);

// ========================================
// GET ALL EMPLOYEES
// GET /api/employees
// ========================================

router.get(
  "/",
  authorizeRoles("admin", "hr"),
  getAllEmployees
);

// ========================================
// EMPLOYEE STATISTICS
// GET /api/employees/stats
// ========================================

router.get(
  "/stats",
  authorizeRoles("admin", "hr"),
  getEmployeeStats
);

// ========================================
// GET DELETED EMPLOYEES
// GET /api/employees/deleted
// ========================================

router.get(
  "/deleted",
  authorizeRoles("admin"),
  getDeletedEmployees
);

// ========================================
// GET SINGLE EMPLOYEE
// GET /api/employees/:id
// ========================================

router.get(
  "/:id",
  authorizeRoles("admin", "hr"),
  getSingleEmployee
);

// ========================================
// UPDATE EMPLOYEE
// PATCH /api/employees/:id
// ========================================

router.patch(
  "/:id",
  authorizeRoles("admin", "hr"),
  updateEmployee
);

// ========================================
// SOFT DELETE EMPLOYEE
// DELETE /api/employees/:id
// ========================================

router.delete(
  "/:id",
  authorizeRoles("admin"),
  deleteEmployee
);

// ========================================
// RESTORE EMPLOYEE
// PATCH /api/employees/:id/restore
// ========================================

router.patch(
  "/:id/restore",
  authorizeRoles("admin"),
  restoreEmployee
);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;