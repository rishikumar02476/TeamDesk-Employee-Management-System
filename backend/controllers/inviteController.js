const crypto = require("node:crypto");

const mongoose = require("mongoose");

const bcrypt = require("bcryptjs");

const mail = require("../utils/teamdeskMail");

const Employee = require("../models/Employee");

const User = require("../models/User");

const Invite = require("../models/Invite");

const eligible = {

  isDeleted: false,

  user: null,

  status: {

    $in: ["Active", "On Leave"],

  },

};

function fail(res, status, message) {

  return res.status(status).json({

    success: false,

    message,

  });

}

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

function ready() {

  return process.env.OTP_SECRET?.length >= 32;

}

async function invite(req, res, next) {

  try {

    const { employeeId } = req.body || {};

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

    const {

      MAIL_USER,

      

      CLIENT_URL,

    } = process.env;

    if (

      !ready() ||

      !MAIL_USER ||

      !mail.configured() ||

      !CLIENT_URL

    ) {

      return fail(

        res,

        503,

        "Check email and OTP configuration"

      );

    }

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

    const code = crypto

      .randomInt(100000, 1000000)

      .toString();

    const hash = digest(

      employee._id,

      employee.email,

      code

    );

    const now = Date.now();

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

    try {

      const transporter = mail;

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

      await Invite.deleteOne({

        _id: employee._id,

        digest: hash,

      });

      return fail(

        res,

        502,

        "Email delivery failed. Check the email service configuration."

      );

    }

    return res.status(200).json({

      success: true,

      message:

        `Invitation sent to ${employee.email}`,

    });

  } catch (error) {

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

    function invalid() {

      return fail(

        res,

        400,

        "Invalid or expired OTP. Ask Admin for a new invitation if required."

      );

    }

    if (

      typeof email !== "string" ||

      typeof otp !== "string" ||

      !/^\d{6}$/.test(otp)

    ) {

      return invalid();

    }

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

    const employee = await Employee.findOne({

      ...eligible,

      email: cleanEmail,

    });

    if (!employee) {

      return invalid();

    }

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

    const enteredHash = digest(

      employee._id,

      cleanEmail,

      otp

    );

    const correctOTP = crypto.timingSafeEqual(

      Buffer.from(ticket.digest),

      Buffer.from(enteredHash)

    );

    if (!correctOTP) {

      return invalid();

    }

    const passwordHash = await bcrypt.hash(

      password,

      12

    );

    const stale = new Error(
      "Invitation expired or already used"
    );

    try {

      await mongoose.connection.transaction(

        async (session) => {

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