const crypto = require("node:crypto");

const bcrypt = require("bcryptjs");

const mongoose = require("mongoose");

const nodemailer = require("nodemailer");

const User = require("../models/User");

const Session = require("../models/Session");

// ========================================
// ERROR RESPONSE
// ========================================

function fail(res, message) {

  return res.status(400).json({

    success: false,

    message,

  });

}

// ========================================
// CLEAN EMAIL
// ========================================

function cleanEmail(value) {

  return typeof value === "string"

    ? value.trim().toLowerCase()

    : "";

}

// ========================================
// SECURE OTP HASH
// ========================================

function hashOTP(email, code) {

  return crypto

    .createHmac(

      "sha256",

      process.env.OTP_SECRET

    )

    .update(

      `reset|${email}|${code}`

    )

    .digest("hex");

}

// ========================================
// SEND PASSWORD RESET EMAIL
// ========================================

async function sendCode(email) {

  const now = Date.now();

  // Generate 6-digit OTP

  const code = crypto

    .randomInt(100000, 1000000)

    .toString();

  const resetHash = hashOTP(

    email,

    code

  );

  // Find active user and check cooldown

  const user = await User.findOneAndUpdate(

    {

      email,

      isActive: true,

      $or: [

        {

          resetNext: null,

        },

        {

          resetNext: {

            $lte: new Date(now),

          },

        },

      ],

    },

    {

      $set: {

        resetHash,

        resetAttempts: 0,

        resetExpires: new Date(

          now + 5 * 60 * 1000

        ),

        resetNext: new Date(

          now + 60 * 1000

        ),

      },

    }

  );

  // Do not reveal whether account exists

  if (!user) return;

  try {

    const transporter =
      nodemailer.createTransport({

        service: "gmail",

        auth: {

          user: process.env.MAIL_USER,

          pass: process.env.MAIL_PASS.replace(
            /\s/g,
            ""
          ),

        },

        connectionTimeout: 10000,

        greetingTimeout: 10000,

        socketTimeout: 15000,

      });

    // Send OTP email

    await transporter.sendMail({

      from:
        `"TeamDesk HR" <${process.env.MAIL_USER}>`,

      to: email,

      subject:
        "TeamDesk | Password Reset Verification",

      text: [

        "TeamDesk Password Reset",

        `Your verification code is ${code}.`,

        "This code is valid for 5 minutes.",

        "Do not share this code with anyone.",

        "If you did not request a password reset, please ignore this email.",

        "VividNex | TeamDesk HR Management",

      ].join("\n\n"),

      html: `

        <div style="
          background:#f1f5f9;
          padding:30px 12px;
          font-family:Arial,sans-serif;
        ">

          <div style="
            max-width:520px;
            margin:auto;
            background:white;
            border-radius:18px;
            overflow:hidden;
          ">

            <div style="
              background:#101828;
              color:white;
              padding:26px;
            ">

              <h1 style="margin:0;">
                TeamDesk
              </h1>

              <p style="
                color:#cbd5e1;
                margin-bottom:0;
              ">
                VividNex HR Management
              </p>

            </div>

            <div style="padding:28px;">

              <h2 style="color:#0f172a;">
                Reset Your Password
              </h2>

              <p style="
                color:#475569;
                line-height:1.7;
              ">

                We received a request to reset
                your TeamDesk account password.

              </p>

              <div style="
                padding:24px 10px;
                margin:25px 0;
                background:#eff6ff;
                border-radius:15px;
                text-align:center;
              ">

                <p style="
                  color:#475569;
                  margin-top:0;
                ">
                  Verification Code
                </p>

                <div style="
                  color:#1d4ed8;
                  font-size:32px;
                  letter-spacing:7px;
                  font-weight:bold;
                ">

                  ${code}

                </div>

              </div>

              <p style="color:#dc2626;">

                This code expires in 5 minutes.

              </p>

              <p style="
                color:#64748b;
                line-height:1.6;
                font-size:14px;
              ">

                Never share this code with anyone.
                If you did not request this change,
                you can ignore this email.

              </p>

            </div>

            <div style="
              background:#f8fafc;
              padding:20px;
              text-align:center;
              font-size:13px;
              color:#64748b;
            ">

              TeamDesk · VividNex

            </div>

          </div>

        </div>

      `,

    });

  } catch (error) {

    // Invalidate undelivered OTP

    await User.updateOne(

      {

        _id: user._id,

        resetHash,

      },

      {

        $unset: {

          resetHash: 1,

        },

      }

    );

    throw error;

  }

}

// ========================================
// FORGOT PASSWORD
// POST /api/auth/forgot-password
// ========================================

function forgot(req, res) {

  const email = cleanEmail(

    req.body?.email

  );

  // Validate email

  if (

    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||

    email.length > 254

  ) {

    return fail(

      res,

      "Please enter a valid email address"

    );

  }

  // Check email configuration

  if (

    !process.env.MAIL_USER ||

    !process.env.MAIL_PASS ||

    !(process.env.OTP_SECRET?.length >= 32)

  ) {

    return res.status(503).json({

      success: false,

      message:
        "Email service configuration unavailable",

    });

  }

  // Same response for registered
  // and unregistered email addresses

  res.status(202).json({

    success: true,

    message:
      "If your account is active, check your email for a verification code.",

  });

  // Send email in background

  setImmediate(() => {

    sendCode(email).catch((error) => {

      console.error(

        "Password reset email failed:",

        error.code || error.name

      );

    });

  });

}

// ========================================
// VERIFY OTP AND RESET PASSWORD
// POST /api/auth/reset-password
// ========================================

async function reset(req, res, next) {

  function invalid() {

    return fail(

      res,

      "Invalid or expired OTP. Request a new code if required."

    );

  }

  try {

    const {

      otp,

      password,

    } = req.body || {};

    const email = cleanEmail(

      req.body?.email

    );

    // Validate OTP

    if (

      !email ||

      typeof otp !== "string" ||

      !/^\d{6}$/.test(otp)

    ) {

      return invalid();

    }

    // Password validation

    if (

      typeof password !== "string" ||

      password.trim().length < 12 ||

      Buffer.byteLength(password, "utf8") > 72

    ) {

      return fail(

        res,

        "Use at least 12 characters and at most 72 bytes"

      );

    }

    // Check OTP expiry and attempts

    const user = await User.findOneAndUpdate(

      {

        email,

        isActive: true,

        resetHash: {

          $type: "string",

        },

        resetAttempts: {

          $lt: 5,

        },

        resetExpires: {

          $gt: new Date(),

        },

      },

      {

        $inc: {

          resetAttempts: 1,

        },

      },

      {

        returnDocument: "after",

      }

    ).select("+resetHash");

    if (!user) {

      return invalid();

    }

    // Hash entered OTP

    const enteredHash = hashOTP(

      email,

      otp

    );

    // Secure comparison

    const correctOTP = crypto.timingSafeEqual(

      Buffer.from(user.resetHash),

      Buffer.from(enteredHash)

    );

    if (!correctOTP) {

      return invalid();

    }

    // Hash new password

    const passwordHash = await bcrypt.hash(

      password,

      12

    );

    const stale = new Error(

      "OTP expired or already consumed"

    );

    // ====================================
    // UPDATE PASSWORD AND REVOKE SESSIONS
    // ====================================

    try {

      await mongoose.connection.transaction(

        async (session) => {

          const changed = await User.updateOne(

            {

              _id: user._id,

              email,

              isActive: true,

              resetHash: user.resetHash,

              resetExpires: {

                $gt: new Date(),

              },

            },

            {

              $set: {

                passwordHash,

                passwordChangedAt: new Date(),

              },

              $unset: {

                resetHash: 1,

                resetAttempts: 1,

                resetExpires: 1,

                resetNext: 1,

              },

            },

            { session }

          );

          if (!changed.modifiedCount) {

            throw stale;

          }

          // Logout previous browser sessions

          await Session.deleteMany(

            {

              user: user._id,

            },

            { session }

          );

        }

      );

    } catch (error) {

      if (error === stale) {

        return invalid();

      }

      throw error;

    }

    return res.status(200).json({

      success: true,

      message:
        "Password changed successfully. Please login again.",

    });

  } catch (error) {

    next(error);

  }

}

// ========================================
// EXPORT
// ========================================

module.exports = {

  forgot,

  reset,

};