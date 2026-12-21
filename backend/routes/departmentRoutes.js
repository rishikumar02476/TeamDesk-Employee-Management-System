const express = require("express");

const router = express.Router();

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

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.use(protect);

router.post(
  "/",
  authorizeRoles("admin", "hr"),
  addDepartment
);

router.get(
  "/",
  authorizeRoles("admin", "hr"),
  getAllDepartments
);

router.get(
  "/stats",
  authorizeRoles("admin", "hr"),
  getDepartmentStats
);

router.get(
  "/deleted",
  authorizeRoles("admin"),
  getDeletedDepartments
);

router.get(
  "/:id",
  authorizeRoles("admin", "hr"),
  getSingleDepartment
);

router.patch(
  "/:id",
  authorizeRoles("admin", "hr"),
  updateDepartment
);

router.delete(
  "/:id",
  authorizeRoles("admin"),
  deleteDepartment
);

router.patch(
  "/:id/restore",
  authorizeRoles("admin"),
  restoreDepartment
);

module.exports = router;