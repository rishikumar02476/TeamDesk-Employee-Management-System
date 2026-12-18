const bcrypt = require("bcryptjs");

const User = require("../models/User");

const generateToken =
  require("../utils/generateToken");

const {

  browser,

  start,

} = require("../middleware/authMiddleware");

// ========================================
// ERROR RESPONSE
// ========================================

function fail(res, status, message) {

  return res.status(status).json({

    success: false,

    message,

  });

}

// ========================================
// EMAIL VALIDATION
// ========================================

function validEmail(email) {

  return (

    typeof email === "string" &&

    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      email.trim()
    )

  );

}

// ========================================
// USER PROFILE
// ========================================

function profile(user) {

  return {

    id: user._id,

    name: user.name,

    email: user.email,

    role: user.role,

    isActive: user.isActive,

    profileImage: user.profileImage,

    lastLogin: user.lastLogin,

    createdAt: user.createdAt,

    updatedAt: user.updatedAt,

  };

}

// ========================================
// REGISTER USER
// ========================================

async function registerUser(req, res, next) {

  try {

    const {

      name,

      email,

      password,

    } = req.body || {};

    if (

      typeof name !== "string" ||

      name.trim().length < 2 ||

      name.trim().length > 100 ||

      !validEmail(email)

    ) {

      return fail(

        res,

        400,

        "Invalid name or email"

      );

    }

    if (

      typeof password !== "string" ||

      !password.trim() ||

      password.length < 8 ||

      Buffer.byteLength(password) > 72

    ) {

      return fail(

        res,

        400,

        "Use at least 8 characters and at most 72 bytes"

      );

    }

    const cleanEmail =
      email.trim().toLowerCase();

    const existingUser = await User.exists({

      email: cleanEmail,

    });

    if (existingUser) {

      return fail(

        res,

        409,

        "Email already registered"

      );

    }

    const passwordHash = await bcrypt.hash(

      password,

      12

    );

    const user = await User.create({

      name: name.trim(),

      email: cleanEmail,

      passwordHash,

      role: "employee",

    });

    return res.status(201).json({

      success: true,

      message: "User registered successfully",

      user: profile(user),

    });

  } catch (error) {

    if (error.code === 11000) {

      return fail(

        res,

        409,

        "Email already registered"

      );

    }

    if (error.name === "ValidationError") {

      return fail(

        res,

        400,

        "Invalid registration details"

      );

    }

    next(error);

  }

}

// ========================================
// LOGIN USER
// ========================================

async function loginUser(req, res, next) {

  try {

    const {

      email,

      password,

    } = req.body || {};

    if (

      !validEmail(email) ||

      typeof password !== "string" ||

      !password.trim()

    ) {

      return fail(

        res,

        400,

        "Valid email and password required"

      );

    }

    // Browser request

    const webRequest =

      Boolean(req.get("Origin")) ||

      req.get("X-TeamDesk") === "web";

    if (webRequest && !browser(req)) {

      return fail(

        res,

        403,

        "Invalid frontend origin. Check CLIENT_URL"

      );

    }

    // Find user

    const user = await User.findOne({

      email: email.trim().toLowerCase(),

    }).select("+passwordHash");

    if (

      !user ||

      Buffer.byteLength(password) > 72

    ) {

      return fail(

        res,

        401,

        "Invalid email or password"

      );

    }

    // Verify password

    const correctPassword =

      await bcrypt.compare(

        password,

        user.passwordHash

      );

    if (!correctPassword) {

      return fail(

        res,

        401,

        "Invalid email or password"

      );

    }

    // Active account check

    if (!user.isActive) {

      return fail(

        res,

        403,

        "Account inactive"

      );

    }

    user.lastLogin = new Date();

    await user.save();

    const result = {

      success: true,

      message: "Login successful",

      user: profile(user),

    };

    if (webRequest) {

      // Create browser session

      await start(req, res, user);

    } else {

      // Existing Postman support

      result.token = generateToken(user._id);

    }

    return res.status(200).json(result);

  } catch (error) {

    next(error);

  }

}

// ========================================
// GET LOGGED-IN USER
// ========================================

function getProfile(req, res) {

  return res.status(200).json({

    success: true,

    message: "Profile fetched successfully",

    user: profile(req.user),

  });

}

// ========================================
// EXPORT
// ========================================

module.exports = {

  registerUser,

  loginUser,

  getProfile,

};