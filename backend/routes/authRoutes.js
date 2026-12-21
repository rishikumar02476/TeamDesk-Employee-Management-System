const express = require("express");

const router = express.Router();

const {

  rateLimit,

} = require("express-rate-limit");

const {

  loginUser,

  getProfile,

} = require("../controllers/authController");

const {

  protect,

  authorizeRoles,

  refresh,

  logout,

} = require("../middleware/authMiddleware");

const {

  invite,

  activate,

} = require("../controllers/inviteController");

const {

  forgot,

  reset,

} = require("../controllers/passwordController");

const {

  updateProfile,

  changePassword,

} = require("../controllers/settingsController");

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

router.use((req, res, next) => {

  res.set("Cache-Control", "no-store");

  next();

});

router.post(

  "/login",

  loginUser

);

router.post("/register", (req, res) => {

  return res.status(403).json({

    success: false,

    message:

      "Admin invitation is required.",

  });

});

router.post(

  "/invite",

  protect,

  authorizeRoles("admin"),

  limit(30),

  invite

);

router.post(

  "/activate",

  limit(25),

  activate

);

router.post(

  "/forgot-password",

  limit(10),

  forgot

);

router.post(

  "/reset-password",

  limit(25),

  reset

);

router.post(

  "/refresh",

  refresh

);

router.post(

  "/logout",

  logout

);

router.get(

  "/me",

  protect,

  getProfile

);

router.patch(

  "/profile",

  protect,

  limit(30),

  updateProfile

);

router.patch(

  "/change-password",

  protect,

  limit(5),

  changePassword

);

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