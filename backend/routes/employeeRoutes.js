const express = require("express");

const router = express.Router();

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

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.use(protect);

router.post(
  "/",
  authorizeRoles("admin", "hr"),
  addEmployee
);

router.get(
  "/",
  authorizeRoles("admin", "hr"),
  getAllEmployees
);

router.get(
  "/stats",
  authorizeRoles("admin", "hr"),
  getEmployeeStats
);

router.get(
  "/deleted",
  authorizeRoles("admin"),
  getDeletedEmployees
);

router.get(
  "/:id",
  authorizeRoles("admin", "hr"),
  getSingleEmployee
);

router.patch(
  "/:id",
  authorizeRoles("admin", "hr"),
  updateEmployee
);

router.delete(
  "/:id",
  authorizeRoles("admin"),
  deleteEmployee
);

router.patch(
  "/:id/restore",
  authorizeRoles("admin"),
  restoreEmployee
);

module.exports = router;