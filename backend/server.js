const express = require("express");

const cors = require("cors");

const dotenv = require("dotenv");

const mongoose = require("mongoose");

// ========================================
// ENVIRONMENT CONFIGURATION
// ========================================

dotenv.config();
const path = require("node:path");
const fs = require("node:fs");
const production = process.env.NODE_ENV === "production";
const dist = path.resolve(__dirname, "../frontend/dist");
if (production) {
  const origin = new URL(process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL);
  if (origin.protocol !== "https:") throw Error("HTTPS frontend URL required");
  process.env.CLIENT_URL = origin.origin;
  for (const key of ["JWT_SECRET","OTP_SECRET"]) {
    if ((process.env[key] || "").length < 32) throw Error("Missing or short "+key);
  }
  if (process.env.JWT_SECRET === process.env.OTP_SECRET) throw Error("Use distinct secrets");
  if (!fs.existsSync(path.join(dist, "index.html"))) throw Error("Build frontend first");
  if (!require("./utils/teamdeskMail").configured()) throw Error("Set MAIL_USER and BREVO_API_KEY");
}

// ========================================
// DATABASE CONNECTION
// ========================================

const connectDB = require("./config/db");

// ========================================
// IMPORT MODELS
// ========================================

const User = require("./models/User");

const Employee = require("./models/Employee");

const Counter = require("./models/Counter");

const Department = require("./models/Department");

const Attendance = require("./models/Attendance");

const Leave = require("./models/Leave");

const Payroll = require("./models/Payroll");

// ========================================
// IMPORT ROUTES
// ========================================

const authRoutes = require(
  "./routes/authRoutes"
);

const employeeRoutes = require(
  "./routes/employeeRoutes"
);

const departmentRoutes = require(
  "./routes/departmentRoutes"
);

const attendanceRoutes = require(
  "./routes/attendanceRoutes"
);

const leaveRoutes = require(
  "./routes/leaveRoutes"
);

const payrollRoutes = require(
  "./routes/payrollRoutes"
);

const dashboardRoutes = require(
  "./routes/dashboardRoutes"
);

const reportRoutes = require(
  "./routes/reportRoutes"
);

// ========================================
// INITIALIZE EXPRESS
// ========================================

const app = express();

const PORT = process.env.PORT || 5000;

app.disable("x-powered-by");
if (production && process.env.RENDER === "true") app.set("trust proxy", 1);

// ========================================
// MIDDLEWARE
// ========================================

// CORS

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

// JSON Parser

app.use(
  express.json({
    limit: "100kb",
  })
);

// URL Encoded Data

app.use(
  express.urlencoded({
    extended: true,
    limit: "100kb",
  })
);

// ========================================
// HOME API
// ========================================

if (!production) app.get("/", (req, res) => {

  return res.status(200).json({

    success: true,

    message: "Welcome to TeamDesk API",

    project: "Employee Management System",

    version: "1.0.0",
  });
});

// ========================================
// HEALTH CHECK API
// ========================================

app.get("/api/health", (req, res) => {

  const isConnected =
    mongoose.connection.readyState === 1;

  return res.status(
    isConnected ? 200 : 503
  ).json({

    success: isConnected,

    server: "Running",

    database: isConnected
      ? "Connected"
      : "Disconnected",

    environment: process.env.NODE_ENV,

    uptime: process.uptime(),

    timestamp: new Date().toISOString(),
  });
});

// ========================================
// AUTHENTICATION ROUTES
// ========================================

app.use(
  "/api/auth",
  authRoutes
);

// ========================================
// EMPLOYEE ROUTES
// ========================================

app.use(
  "/api/employees",
  employeeRoutes
);

// ========================================
// DEPARTMENT ROUTES
// ========================================

app.use(
  "/api/departments",
  departmentRoutes
);

// ========================================
// ATTENDANCE ROUTES
// ========================================

app.use(
  "/api/attendance",
  attendanceRoutes
);

// ========================================
// LEAVE ROUTES
// ========================================

app.use(
  "/api/leaves",
  leaveRoutes
);

// ========================================
// PAYROLL ROUTES
// ========================================

app.use(
  "/api/payroll",
  payrollRoutes
);

// ========================================
// DASHBOARD ROUTES
// ========================================

app.use(
  "/api/dashboard",
  dashboardRoutes
);

// ========================================
// REPORT ROUTES
// ========================================

app.use(
  "/api/reports",
  reportRoutes
);

// ========================================
// ROUTE NOT FOUND
// ========================================

if (production) {
  app.use("/api", (req, res) => res.status(404).json({
    success: false, message: "API route not found"
  }));
  app.use(express.static(dist, {index:false, redirect:false}));
  app.get(/.*/, (req, res, next) => {
    if (!req.accepts("html") || req.path.startsWith("/assets/")) return next();
    res.set("Cache-Control", "no-cache");
    return res.sendFile(path.join(dist, "index.html"));
  });
}
app.use((req, res) => {
  return res.status(404).json({

    success: false,

    message: "API route not found",
  });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((error, req, res, next) => {

  console.error("Error Type:", error.name);

  if (error.type === "entity.parse.failed") {

    return res.status(400).json({

      success: false,

      message: "Invalid JSON format",
    });
  }

  if (error.type === "entity.too.large") {

    return res.status(413).json({

      success: false,

      message: "Request body is too large",
    });
  }

  if (error.name === "CastError") {

    return res.status(400).json({

      success: false,

      message: "Invalid data format",
    });
  }

  if (error.code === 11000) {

    return res.status(409).json({

      success: false,

      message: "Duplicate record found",
    });
  }

  if (error.name === "ValidationError") {

    return res.status(400).json({

      success: false,

      message: "Data validation failed",
    });
  }

  return res.status(500).json({

    success: false,

    message: "Internal Server Error",
  });
});

// ========================================
// START BACKEND SERVER
// ========================================

const startServer = async () => {

  try {

    // Connect MongoDB

    await connectDB();

    // Initialize database models

    await User.init();

    await Employee.init();

    await Counter.init();

    await Department.init();

    await Attendance.init();

    await Leave.init();

    await Payroll.init();

    // Start Express server

    app.listen(PORT, "0.0.0.0", () => {

      console.log("================================");

      console.log("TeamDesk Backend Started");

      console.log(`Server: http://localhost:${PORT}`);

      console.log(
        `Environment: ${process.env.NODE_ENV}`
      );

      console.log("Authentication Routes Ready");

      console.log("Employee Routes Ready");

      console.log("Department Routes Ready");

      console.log("Attendance Routes Ready");

      console.log("Leave Routes Ready");

      console.log("Payroll Routes Ready");

      console.log("Dashboard Routes Ready");

      console.log("Report Routes Ready");

      console.log("================================");
    });

  } catch (error) {

    console.error("Server Startup Failed");

    console.error("Error Type:", error.name);

    console.error("Error Code:", error.code);

    if (!process.env.MONGO_URI) {

      console.error("Check MONGO_URI in .env");
    }

    if (error.code === 18) {

      console.error(
        "Check database username and password"
      );
    }

    if (error.code === 8000) {

      console.error(
        "Check MongoDB Atlas database permissions"
      );
    }

    process.exit(1);
  }
};

startServer();