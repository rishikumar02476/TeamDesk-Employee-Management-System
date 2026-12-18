const express = require("express");

const router = express.Router();

// ========================================
// IMPORT LEAVE CONTROLLERS
// ========================================

const {

  applyLeave,

  getAllLeaves,

  reviewLeave,

  cancelLeave,

  getLeaveBalance,

  getLeaveStats,

} = require("../controllers/leaveController");

// ========================================
// IMPORT AUTHENTICATION MIDDLEWARE
// ========================================

const {

  protect,

  authorizeRoles,

} = require("../middleware/authMiddleware");

// ========================================
// PROTECT ALL LEAVE ROUTES
// ========================================

router.use(protect);

router.use(
  authorizeRoles("admin", "hr", "employee")
);

// ========================================
// APPLY LEAVE
// POST /api/leaves
// ========================================

router.post(
  "/",
  applyLeave
);

// ========================================
// GET ALL LEAVES / OWN LEAVES
// GET /api/leaves
// ========================================

router.get(
  "/",
  getAllLeaves
);

// ========================================
// GET LEAVE BALANCE
// GET /api/leaves/balance
// ========================================

router.get(
  "/balance",
  getLeaveBalance
);

// ========================================
// GET LEAVE STATISTICS
// GET /api/leaves/stats
// ========================================

router.get(
  "/stats",

  authorizeRoles("admin", "hr"),

  getLeaveStats
);

// ========================================
// APPROVE OR REJECT LEAVE
// PATCH /api/leaves/:id/review
// ========================================

router.patch(
  "/:id/review",

  authorizeRoles("admin", "hr"),

  reviewLeave
);

// ========================================
// CANCEL LEAVE
// PATCH /api/leaves/:id/cancel
// ========================================

router.patch(
  "/:id/cancel",

  cancelLeave
);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;