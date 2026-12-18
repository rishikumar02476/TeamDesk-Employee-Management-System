const jwt = require("jsonwebtoken");

const crypto = require("node:crypto");

const User = require("../models/User");

const Session = require("../models/Session");

// ========================================
// COOKIE SETTINGS
// ========================================

const base = {

  httpOnly: true,

  secure:
    process.env.NODE_ENV === "production",

  sameSite: "strict",

  path: "/api",

};

// ========================================
// JWT VERIFICATION SETTINGS
// ========================================

const verifyOptions = {

  algorithms: ["HS256"],

  issuer: "teamdesk",

  audience: "teamdesk-api",

};

// ========================================
// VERIFY FRONTEND ORIGIN
// ========================================

function browser(req) {

  return (

    req.get("X-TeamDesk") === "web" &&

    Boolean(process.env.CLIENT_URL) &&

    req.get("Origin") === process.env.CLIENT_URL

  );

}

// ========================================
// READ COOKIE
// ========================================

function cookie(req, key) {

  return (

    (req.headers.cookie || "")

      .split(";")

      .map((item) => item.trim())

      .find((item) =>
        item.startsWith(key + "=")
      )

      ?.slice(key.length + 1)

      || ""

  );

}

// ========================================
// HASH REFRESH TOKEN
// ========================================

function hash(value) {

  return crypto

    .createHash("sha256")

    .update(value)

    .digest("hex");

}

// ========================================
// GENERATE RANDOM REFRESH TOKEN
// ========================================

function secret() {

  return crypto

    .randomBytes(32)

    .toString("hex");

}

// ========================================
// UNAUTHORIZED RESPONSE
// ========================================

function deny(res) {

  return res.status(401).json({

    success: false,

    message: "Please sign in again",

  });

}

// ========================================
// ISSUE ACCESS AND REFRESH COOKIES
// ========================================

function issue(res, session, rawToken) {

  const accessToken = jwt.sign(

    {

      sub: String(session.user),

      sid: String(session._id),

    },

    process.env.JWT_SECRET,

    {

      algorithm: "HS256",

      issuer: "teamdesk",

      audience: "teamdesk-api",

      expiresIn: "15m",

    }

  );

  // Access token

  res.cookie(

    "td_session",

    accessToken,

    base

  );

  // Refresh token

  const refreshOptions = {

    ...base,

    path: "/api/auth",

  };

  if (session.remember) {

    refreshOptions.expires =
      session.expiresAt;

  }

  res.cookie(

    "td_refresh",

    rawToken,

    refreshOptions

  );

}

// ========================================
// CREATE LOGIN SESSION
// ========================================

async function start(req, res, user) {

  const remember =
    req.body?.rememberMe === true;

  const rawToken = secret();

  const oldToken = cookie(
    req,
    "td_refresh"
  );

  // Remove previous browser session

  if (oldToken) {

    await Session.deleteOne({

      digest: hash(oldToken),

    });

  }

  const durationHours = remember

    ? 168

    : 8;

  const session = await Session.create({

    user: user._id,

    remember,

    digest: hash(rawToken),

    expiresAt: new Date(

      Date.now() +

      durationHours * 60 * 60 * 1000

    ),

  });

  issue(res, session, rawToken);

}

// ========================================
// REFRESH TOKEN ROTATION
// ========================================

async function refresh(req, res, next) {

  try {

    if (!browser(req)) {

      return res.status(403).json({

        success: false,

        message: "Invalid request origin",

      });

    }

    const oldToken = cookie(
      req,
      "td_refresh"
    );

    if (!oldToken) {

      return deny(res);

    }

    const newToken = secret();

    // Atomically replace previous token

    const session =
      await Session.findOneAndUpdate(

        {

          digest: hash(oldToken),

          expiresAt: {

            $gt: new Date(),

          },

        },

        {

          $set: {

            digest: hash(newToken),

          },

        },

        {

          returnDocument: "after",

        }

      );

    if (!session) {

      return deny(res);

    }

    // Verify user account

    const activeUser = await User.exists({

      _id: session.user,

      isActive: true,

    });

    if (!activeUser) {

      await Session.deleteOne({

        _id: session._id,

      });

      return deny(res);

    }

    // Issue new cookies

    issue(res, session, newToken);

    return res.status(200).json({

      success: true,

      message: "Session refreshed",

    });

  } catch (error) {

    next(error);

  }

}

// ========================================
// LOGOUT
// ========================================

async function logout(req, res, next) {

  try {

    if (!browser(req)) {

      return res.status(403).json({

        success: false,

        message: "Invalid request origin",

      });

    }

    const rawToken = cookie(
      req,
      "td_refresh"
    );

    if (rawToken) {

      await Session.deleteOne({

        digest: hash(rawToken),

      });

    }

    res.clearCookie(

      "td_session",

      base

    );

    res.clearCookie(

      "td_refresh",

      {

        ...base,

        path: "/api/auth",

      }

    );

    return res.status(200).json({

      success: true,

      message: "Logout successful",

    });

  } catch (error) {

    next(error);

  }

}

// ========================================
// PROTECT PRIVATE ROUTES
// ========================================

async function protect(req, res, next) {

  try {

    const authorization =
      req.get("Authorization");

    const token = authorization

      ? authorization.match(
          /^Bearer\s+(\S+)$/i
        )?.[1]

      : cookie(req, "td_session");

    if (!token) {

      return deny(res);

    }

    // Verify browser modification requests

    if (

      !authorization &&

      !["GET", "HEAD"].includes(req.method) &&

      !browser(req)

    ) {

      return res.status(403).json({

        success: false,

        message: "Invalid request origin",

      });

    }

    const decoded = jwt.verify(

      token,

      process.env.JWT_SECRET,

      verifyOptions

    );

    // Validate payload

    if (

      typeof decoded.sub !== "string" ||

      !/^[a-f0-9]{24}$/i.test(decoded.sub) ||

      typeof decoded.exp !== "number"

    ) {

      return deny(res);

    }

    // Verify browser database session

    if (!authorization || decoded.sid) {

      if (

        !decoded.sid ||

        !/^[a-f0-9]{24}$/i.test(decoded.sid)

      ) {

        return deny(res);

      }

      const validSession =
        await Session.exists({

          _id: decoded.sid,

          user: decoded.sub,

          expiresAt: {

            $gt: new Date(),

          },

        });

      if (!validSession) {

        return deny(res);

      }

    }

    // Find logged-in user

    const user = await User.findById(

      decoded.sub

    ).select("-passwordHash");

    if (!user) {

      return deny(res);

    }

    if (!user.isActive) {

      return res.status(403).json({

        success: false,

        message: "Account inactive",

      });

    }

    req.user = user;

    next();

  } catch (error) {

    if (error instanceof jwt.JsonWebTokenError) {

      return deny(res);

    }

    next(error);

  }

}

// ========================================
// ROLE BASED AUTHORIZATION
// ========================================

const authorizeRoles = (...roles) => {

  return (req, res, next) => {

    if (!req.user) {

      return deny(res);

    }

    if (!roles.includes(req.user.role)) {

      return res.status(403).json({

        success: false,

        message: "Access denied",

      });

    }

    next();

  };

};

// ========================================
// EXPORT
// ========================================

module.exports = {

  browser,

  start,

  protect,

  authorizeRoles,

  refresh,

  logout,

};