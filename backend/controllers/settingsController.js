const sharp = require("sharp");

const bcrypt = require("bcryptjs");

const mongoose = require("mongoose");

const User = require("../models/User");

const Session = require("../models/Session");

function fail(res, message, status = 400) {

  return res.status(status).json({

    success: false,

    message,

  });

}

async function updateProfile(req, res, next) {

  try {

    const {

      name,

      profileImage,

    } = req.body || {};

    const changes = {};

    if (name !== undefined) {

      if (

        typeof name !== "string" ||

        name.trim().length < 2 ||

        name.trim().length > 100 ||

        /[\x00-\x1f\x7f]/.test(name)

      ) {

        return fail(

          res,

          "Enter a valid name containing 2 to 100 characters."

        );

      }

      changes.name = name.trim();

    }

    if (profileImage === "") {

      changes.profileImage = "";

    }

    else if (profileImage !== undefined) {

      const prefix = "data:image/jpeg;base64,";

      if (

        typeof profileImage !== "string" ||

        profileImage.length > 80000 ||

        !profileImage.startsWith(prefix)

      ) {

        return fail(

          res,

          "Invalid profile image."

        );

      }

      try {

        const input = Buffer.from(

          profileImage.slice(prefix.length),

          "base64"

        );

        if (

          input[0] !== 255 ||

          input[1] !== 216

        ) {

          return fail(

            res,

            "JPEG image required."

          );

        }

        const output = await sharp(

          input,

          {

            limitInputPixels: 1000000,

          }

        )

          .rotate()

          .resize(240, 240, {

            fit: "cover",

          })

          .jpeg({

            quality: 82,

          })

          .toBuffer();

        changes.profileImage =

          prefix + output.toString("base64");

      } catch {

        return fail(

          res,

          "Cannot process this photo. Choose another image."

        );

      }

    }

    if (!Object.keys(changes).length) {

      return fail(

        res,

        "No profile changes provided."

      );

    }

    const user = await User.findOneAndUpdate(

      {

        _id: req.user._id,

        isActive: true,

      },

      {

        $set: changes,

      },

      {

        returnDocument: "after",

        runValidators: true,

      }

    );

    if (!user) {

      return fail(

        res,

        "Account unavailable",

        403

      );

    }

    return res.status(200).json({

      success: true,

      message: "Profile updated successfully",

    });

  } catch (error) {

    next(error);

  }

}

async function changePassword(req, res, next) {

  try {

    const {

      currentPassword,

      newPassword,

    } = req.body || {};

    if (

      typeof currentPassword !== "string" ||

      !currentPassword ||

      Buffer.byteLength(currentPassword) > 72

    ) {

      return fail(

        res,

        "Please enter your current password."

      );

    }

    if (

      typeof newPassword !== "string" ||

      newPassword.trim().length < 12 ||

      Buffer.byteLength(newPassword) > 72

    ) {

      return fail(

        res,

        "Use at least 12 characters and at most 72 bytes."

      );

    }

    const user = await User.findOne({

      _id: req.user._id,

      isActive: true,

    }).select("+passwordHash");

    if (!user) {

      return fail(

        res,

        "Account unavailable.",

        403

      );

    }

    const correctPassword =

      await bcrypt.compare(

        currentPassword,

        user.passwordHash

      );

    if (!correctPassword) {

      return fail(

        res,

        "Current password is incorrect."

      );

    }

    if (currentPassword === newPassword) {

      return fail(

        res,

        "New password must be different from current password."

      );

    }

    const passwordHash = await bcrypt.hash(

      newPassword,

      12

    );

    const stale = new Error(

      "Account changed"

    );

    try {

      await mongoose.connection.transaction(

        async (session) => {

          const result = await User.updateOne(

            {

              _id: user._id,

              isActive: true,

              passwordHash: user.passwordHash,

            },

            {

              $set: {

                passwordHash,

                passwordChangedAt: new Date(),

              },

              $unset: {

                resetHash: 1,

                resetExpires: 1,

                resetAttempts: 1,

                resetNext: 1,

              },

            },

            { session }

          );

          if (!result.modifiedCount) {

            throw stale;

          }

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

        return fail(

          res,

          "Account changed. Please sign in again.",

          409

        );

      }

      throw error;

    }

    res.clearCookie(

      "td_session",

      {

        path: "/api",

      }

    );

    res.clearCookie(

      "td_refresh",

      {

        path: "/api/auth",

      }

    );

    return res.status(200).json({

      success: true,

      message:

        "Password changed successfully. Please login again.",

    });

  } catch (error) {

    next(error);

  }

}

module.exports = {

  updateProfile,

  changePassword,

};