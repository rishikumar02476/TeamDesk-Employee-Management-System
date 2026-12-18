const express = require("express");

const router = express.Router();

// ========================================
// IMPORT DEPARTMENT CONTROLLERS
// ========================================

const {
  addDepartment,
  getAllDepartments,
  getSingleDepartment,
  getDepartmentStats,
} = require("../controllers/departmentController");

const {
  updateDepartment,
  deleteDepartment,
  getDeletedDepartments,
  restoreDepartment,
} = require("../controllers/departmentActionController");

// ========================================
// IMPORT MIDDLEWARE
// ========================================

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// ========================================
// PROTECT ALL DEPARTMENT ROUTES
// ========================================

router.use(protect);

// ========================================
// ADD DEPARTMENT
// POST /api/departments
// ========================================

router.post(
  "/",
  authorizeRoles("admin", "hr"),
  addDepartment
);

// ========================================
// GET ALL DEPARTMENTS
// GET /api/departments
// ========================================

router.get(
  "/",
  authorizeRoles("admin", "hr"),
  getAllDepartments
);

// ========================================
// GET DEPARTMENT STATISTICS
// GET /api/departments/stats
// ========================================

router.get(
  "/stats",
  authorizeRoles("admin", "hr"),
  getDepartmentStats
);

// ========================================
// GET DELETED DEPARTMENTS
// GET /api/departments/deleted
// ========================================

router.get(
  "/deleted",
  authorizeRoles("admin"),
  getDeletedDepartments
);

// ========================================
// GET SINGLE DEPARTMENT
// GET /api/departments/:id
// ========================================

router.get(
  "/:id",
  authorizeRoles("admin", "hr"),
  getSingleDepartment
);

// ========================================
// UPDATE DEPARTMENT
// PATCH /api/departments/:id
// ========================================

router.patch(
  "/:id",
  authorizeRoles("admin", "hr"),
  updateDepartment
);

// ========================================
// DELETE DEPARTMENT
// DELETE /api/departments/:id
// ========================================

router.delete(
  "/:id",
  authorizeRoles("admin"),
  deleteDepartment
);

// ========================================
// RESTORE DEPARTMENT
// PATCH /api/departments/:id/restore
// ========================================

router.patch(
  "/:id/restore",
  authorizeRoles("admin"),
  restoreDepartment
);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;