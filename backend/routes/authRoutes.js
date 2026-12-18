const express = require("express");

const router = express.Router();

const {

  rateLimit,

} = require("express-rate-limit");

// ========================================
// AUTH CONTROLLERS
// ========================================

const {

  loginUser,

  getProfile,

} = require("../controllers/authController");

// ========================================
// AUTH MIDDLEWARE
// ========================================

const {

  protect,

  authorizeRoles,

  refresh,

  logout,

} = require("../middleware/authMiddleware");

// ========================================
// INVITATION CONTROLLERS
// ========================================

const {

  invite,

  activate,

} = require("../controllers/inviteController");

// ========================================
// PASSWORD RESET CONTROLLERS
// ========================================

const {

  forgot,

  reset,

} = require("../controllers/passwordController");

// ========================================
// SETTINGS CONTROLLERS
// ========================================

const {

  updateProfile,

  changePassword,

} = require("../controllers/settingsController");

// ========================================
// RATE LIMITING
// ========================================

function limit(maxRequests) {

  return rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: maxRequests,

    standardHeaders: true,

    legacyHeaders: false,

    message: {

      success: false,

      message:

        "Too many requests. Please try again later.",

    },

  });

}

// ========================================
// DISABLE AUTH CACHE
// ========================================

router.use((req, res, next) => {

  res.set("Cache-Control", "no-store");

  next();

});

// ========================================
// LOGIN
// ========================================

router.post(

  "/login",

  loginUser

);

// ========================================
// BLOCK PUBLIC REGISTRATION
// ========================================

router.post("/register", (req, res) => {

  return res.status(403).json({

    success: false,

    message:

      "Admin invitation is required.",

  });

});

// ========================================
// EMPLOYEE INVITATION
// ========================================

router.post(

  "/invite",

  protect,

  authorizeRoles("admin"),

  limit(30),

  invite

);

// ========================================
// EMPLOYEE ACCOUNT ACTIVATION
// ========================================

router.post(

  "/activate",

  limit(25),

  activate

);

// ========================================
// FORGOT PASSWORD
// ========================================

router.post(

  "/forgot-password",

  limit(10),

  forgot

);

// ========================================
// RESET PASSWORD
// ========================================

router.post(

  "/reset-password",

  limit(25),

  reset

);

// ========================================
// REFRESH SESSION
// ========================================

router.post(

  "/refresh",

  refresh

);

// ========================================
// LOGOUT
// ========================================

router.post(

  "/logout",

  logout

);

// ========================================
// GET CURRENT PROFILE
// ========================================

router.get(

  "/me",

  protect,

  getProfile

);

// ========================================
// UPDATE PROFILE
// ========================================

router.patch(

  "/profile",

  protect,

  limit(30),

  updateProfile

);

// ========================================
// CHANGE PASSWORD
// ========================================

router.patch(

  "/change-password",

  protect,

  limit(5),

  changePassword

);

// ========================================
// ADMIN ONLY
// ========================================

router.get(

  "/admin",

  protect,

  authorizeRoles("admin"),

  (req, res) => {

    return res.status(200).json({

      success: true,

      message: "Welcome Admin",

      name: req.user.name,

      role: req.user.role,

    });

  }

);

// ========================================
// ADMIN AND HR
// ========================================

router.get(

  "/management",

  protect,

  authorizeRoles("admin", "hr"),

  (req, res) => {

    return res.status(200).json({

      success: true,

      message: "Management access granted",

      name: req.user.name,

      role: req.user.role,

    });

  }

);

module.exports = router;