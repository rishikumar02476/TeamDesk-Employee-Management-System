const express = require("express");

const router = express.Router();

const {

  getDashboardOverview,

  getDashboardStats,

  getDashboardCharts,

  getDashboardActivities,

} = require("../controllers/dashboardController");

const {

  protect,

  authorizeRoles,

} = require("../middleware/authMiddleware");

router.use(protect);

router.use(
  authorizeRoles("admin", "hr")
);

router.get(
  "/",

  getDashboardOverview
);

router.get(
  "/stats",

  getDashboardStats
);

router.get(
  "/charts",

  getDashboardCharts
);

router.get(
  "/activities",

  getDashboardActivities
);

module.exports = router;