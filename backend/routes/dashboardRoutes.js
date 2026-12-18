const express = require("express");

const router = express.Router();

// ========================================
// IMPORT DASHBOARD CONTROLLERS
// ========================================

const {

  getDashboardOverview,

  getDashboardStats,

  getDashboardCharts,

  getDashboardActivities,

} = require("../controllers/dashboardController");

// ========================================
// IMPORT AUTHENTICATION MIDDLEWARE
// ========================================

const {

  protect,

  authorizeRoles,

} = require("../middleware/authMiddleware");

// ========================================
// PROTECT ALL DASHBOARD ROUTES
// ========================================

router.use(protect);

// Only Admin and HR

router.use(
  authorizeRoles("admin", "hr")
);

// ========================================
// COMPLETE DASHBOARD
// GET /api/dashboard
// ========================================

router.get(
  "/",

  getDashboardOverview
);

// ========================================
// DASHBOARD STATISTICS
// GET /api/dashboard/stats
// ========================================

router.get(
  "/stats",

  getDashboardStats
);

// ========================================
// DASHBOARD CHARTS
// GET /api/dashboard/charts
// ========================================

router.get(
  "/charts",

  getDashboardCharts
);

// ========================================
// RECENT ACTIVITIES
// GET /api/dashboard/activities
// ========================================

router.get(
  "/activities",

  getDashboardActivities
);

// ========================================
// EXPORT ROUTER
// ========================================

module.exports = router;