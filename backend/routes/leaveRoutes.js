const express = require("express");

const router = express.Router();

const {

  applyLeave,

  getAllLeaves,

  reviewLeave,

  cancelLeave,

  getLeaveBalance,

  getLeaveStats,

} = require("../controllers/leaveController");

const {

  protect,

  authorizeRoles,

} = require("../middleware/authMiddleware");

router.use(protect);

router.use(
  authorizeRoles("admin", "hr", "employee")
);

router.post(
  "/",
  applyLeave
);

router.get(
  "/",
  getAllLeaves
);

router.get(
  "/balance",
  getLeaveBalance
);

router.get(
  "/stats",

  authorizeRoles("admin", "hr"),

  getLeaveStats
);

router.patch(
  "/:id/review",

  authorizeRoles("admin", "hr"),

  reviewLeave
);

router.patch(
  "/:id/cancel",

  cancelLeave
);

module.exports = router;