const crypto = require("node:crypto");

const mongoose = require("mongoose");

const bcrypt = require("bcryptjs");

const nodemailer = require("nodemailer");

const Employee = require("../models/Employee");

const User = require("../models/User");

const Invite = require("../models/Invite");

// ========================================
// ELIGIBLE EMPLOYEES
// ========================================

const eligible = {

  isDeleted: false,

  user: null,

  status: {

    $in: ["Active", "On Leave"],

  },

};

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
// HASH OTP
// ========================================

function digest(employeeId, email, code) {

  return crypto

    .createHmac(

      "sha256",

      process.env.OTP_SECRET

    )

    .update(

      `activate|${employeeId}|${email}|${code}`

    )

    .digest("hex");

}

// ========================================
// CHECK OTP CONFIGURATION
// ========================================

function ready() {

  return process.env.OTP_SECRET?.length >= 32;

}

// ========================================
// SEND EMPLOYEE INVITATION
// POST /api/auth/invite
// ADMIN ONLY
// ========================================

async function invite(req, res, next) {

  try {

    const { employeeId } = req.body || {};

    // Validate Employee ID

    if (

      typeof employeeId !== "string" ||

      !/^EMP\d{3,}$/i.test(employeeId.trim())

    ) {

      return fail(

        res,

        400,

        "Please enter a valid employee ID"

      );

    }

    // Email configuration

    const {

      MAIL_USER,

      MAIL_PASS,

      CLIENT_URL,

    } = process.env;

    if (

      !ready() ||

      !MAIL_USER ||

      !MAIL_PASS ||

      !CLIENT_URL

    ) {

      return fail(

        res,

        503,

        "Check email and OTP configuration"

      );

    }

    // Find employee

    const employee = await Employee.findOne({

      ...eligible,

      employeeId:
        employeeId.trim().toUpperCase(),

    });

    if (!employee) {

      return fail(

        res,

        409,

        "Employee unavailable or already linked"

      );

    }

    // Check existing account

    const existingUser = await User.exists({

      email: employee.email,

    });

    if (existingUser) {

      return fail(

        res,

        409,

        "An account already exists for this email"

      );

    }

    // Generate secure six-digit OTP

    const code = crypto

      .randomInt(100000, 1000000)

      .toString();

    // Hash OTP

    const hash = digest(

      employee._id,

      employee.email,

      code

    );

    const now = Date.now();

    // Save invitation with cooldown

    await Invite.findOneAndUpdate(

      {

        _id: employee._id,

        resendAt: {

          $lte: new Date(now),

        },

      },

      {

        $set: {

          email: employee.email,

          digest: hash,

          attempts: 0,

          resendAt: new Date(

            now + 60 * 1000

          ),

          expiresAt: new Date(

            now + 5 * 60 * 1000

          ),

        },

      },

      {

        upsert: true,

        runValidators: true,

      }

    );

    // ====================================
    // SEND EMAIL
    // ====================================

    try {

      const transporter =
        nodemailer.createTransport({

          service: "gmail",

          auth: {

            user: MAIL_USER,

            pass: MAIL_PASS.replace(/\s/g, ""),

          },

          connectionTimeout: 10000,

          greetingTimeout: 10000,

          socketTimeout: 15000,

        });

      const activationUrl =
        `${CLIENT_URL}/activate`;

      await transporter.sendMail({

        from: `"TeamDesk HR" <${MAIL_USER}>`,

        to: employee.email,

        subject:
          "TeamDesk | Activate Your Employee Account",

        text: [

          `Hello ${employee.name},`,

          "Welcome to TeamDesk.",

          `Your account activation OTP is ${code}.`,

          "This OTP is valid for 5 minutes.",

          `Open ${activationUrl} to activate your account.`,

          "Do not share this code with anyone.",

          "If you did not expect this invitation, contact your administrator.",

          "TeamDesk HR Management",

        ].join("\n\n"),

      });

    } catch {

      // Remove unusable invitation

      await Invite.deleteOne({

        _id: employee._id,

        digest: hash,

      });

      return fail(

        res,

        502,

        "Email delivery failed. Check Gmail App Password and SMTP access."

      );

    }

    // Success

    return res.status(200).json({

      success: true,

      message:

        `Invitation sent to ${employee.email}`,

    });

  } catch (error) {

    // Prevent repeated invitations

    if (error.code === 11000) {

      return fail(

        res,

        429,

        "Please wait 60 seconds before resending OTP"

      );

    }

    next(error);

  }

}

// ========================================
// VERIFY OTP AND CREATE EMPLOYEE ACCOUNT
// POST /api/auth/activate
// ========================================

async function activate(req, res, next) {

  try {

    if (!ready()) {

      return fail(

        res,

        503,

        "OTP configuration unavailable"

      );

    }

    const {

      email,

      otp,

      password,

    } = req.body || {};

    // Generic error response

    function invalid() {

      return fail(

        res,

        400,

        "Invalid or expired OTP. Ask Admin for a new invitation if required."

      );

    }

    // Validate email and OTP

    if (

      typeof email !== "string" ||

      typeof otp !== "string" ||

      !/^\d{6}$/.test(otp)

    ) {

      return invalid();

    }

    // Validate password

    if (

      typeof password !== "string" ||

      password.trim().length < 12 ||

      Buffer.byteLength(password, "utf8") > 72

    ) {

      return fail(

        res,

        400,

        "Use at least 12 characters and at most 72 bytes"

      );

    }

    const cleanEmail =
      email.trim().toLowerCase();

    // Find eligible employee

    const employee = await Employee.findOne({

      ...eligible,

      email: cleanEmail,

    });

    if (!employee) {

      return invalid();

    }

    // Check OTP attempts and expiration

    const ticket =
      await Invite.findOneAndUpdate(

        {

          _id: employee._id,

          email: cleanEmail,

          expiresAt: {

            $gt: new Date(),

          },

          attempts: {

            $lt: 5,

          },

        },

        {

          $inc: {

            attempts: 1,

          },

        },

        {

          returnDocument: "after",

        }

      );

    if (!ticket) {

      return invalid();

    }

    // Hash entered OTP

    const enteredHash = digest(

      employee._id,

      cleanEmail,

      otp

    );

    // Compare OTP hashes

    const correctOTP = crypto.timingSafeEqual(

      Buffer.from(ticket.digest),

      Buffer.from(enteredHash)

    );

    if (!correctOTP) {

      return invalid();

    }

    // Hash employee password

    const passwordHash = await bcrypt.hash(

      password,

      12

    );

    // ====================================
    // CREATE ACCOUNT AND LINK EMPLOYEE
    // ====================================

    const stale = new Error(
      "Invitation expired or already used"
    );

    try {

      await mongoose.connection.transaction(

        async (session) => {

          // Consume invitation once

          const used = await Invite.deleteOne(

            {

              _id: employee._id,

              digest: ticket.digest,

              expiresAt: {

                $gt: new Date(),

              },

            },

            { session }

          );

          if (!used.deletedCount) {

            throw stale;

          }

          // Create user account

          const [user] = await User.create(

            [

              {

                name: employee.name,

                email: cleanEmail,

                passwordHash,

                role: "employee",

                isActive: true,

              },

            ],

            { session }

          );

          // Link account to employee profile

          const linked =
            await Employee.updateOne(

              {

                ...eligible,

                _id: employee._id,

                email: cleanEmail,

              },

              {

                $set: {

                  user: user._id,

                },

              },

              { session }

            );

          if (!linked.modifiedCount) {

            throw stale;

          }

        }

      );

    } catch (error) {

      if (

        error === stale ||

        error.code === 11000

      ) {

        return invalid();

      }

      throw error;

    }

    return res.status(201).json({

      success: true,

      message:
        "Account activated successfully. Please login.",

    });

  } catch (error) {

    next(error);

  }

}



module.exports = {

  invite,

  activate,

};