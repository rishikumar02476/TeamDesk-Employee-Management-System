const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    departmentId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,

      match: [
        /^DEP[0-9]{3,}$/,
        "Invalid department ID",
      ],
    },

    name: {
      type: String,

      required: [
        true,
        "Department name is required",
      ],

      trim: true,

      minlength: [
        2,
        "Department name must contain at least 2 characters",
      ],

      maxlength: [
        100,
        "Department name cannot exceed 100 characters",
      ],
    },

    normalizedName: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      select: false,
    },

    code: {
      type: String,

      required: [
        true,
        "Department code is required",
      ],

      unique: true,

      uppercase: true,

      trim: true,

      match: [
        /^[A-Z0-9]{2,10}$/,
        "Department code must contain 2 to 10 letters or numbers",
      ],
    },

    description: {
      type: String,

      trim: true,

      default: "",

      maxlength: [
        500,
        "Description cannot exceed 500 characters",
      ],
    },

    location: {
      type: String,

      trim: true,

      default: "",

      maxlength: [
        100,
        "Location cannot exceed 100 characters",
      ],
    },

    status: {
      type: String,

      enum: [
        "Active",
        "Inactive",
      ],

      default: "Active",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      default: null,
    },

    isDeleted: {
      type: Boolean,

      default: false,
    },

    deletedAt: {
      type: Date,

      default: null,
    },

    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      default: null,
    },
  },

  {
    timestamps: true,
  }
);

departmentSchema.index({
  isDeleted: 1,
  status: 1,
  name: 1,
});

departmentSchema.set("toJSON", {
  transform: function (doc, ret) {

    delete ret.__v;

    delete ret.normalizedName;

    return ret;
  },
});

departmentSchema.add({

  headId: {
    type: String,
    default: "",
    trim: true,
  },

  color: {
    type: String,
    default: "blue",
    required: true,

    enum: [
      "blue",
      "purple",
      "emerald",
      "orange",
      "pink",
      "cyan",
    ],
  },

});

departmentSchema.statics.checkDetails =
  async function (body, name, session) {

    const fields = {};

    if (body.color !== undefined) {

      if (
        typeof body.color !== "string" ||
        !this.schema
          .path("color")
          .enumValues.includes(body.color)
      ) {

        return {
          error: "Invalid department color",
        };

      }

      fields.color = body.color;

    }

    if (body.headId !== undefined) {

      if (typeof body.headId !== "string") {

        return {
          error: "Invalid department head ID",
        };

      }

      const id = body.headId
        .trim()
        .toUpperCase();

      if (id) {

        if (!/^EMP[0-9]{3,}$/.test(id)) {

          return {
            error: "Invalid employee code",
          };

        }

        const query = mongoose
          .model("Employee")
          .findOne({

            employeeId: id,

            isDeleted: false,

            status: {
              $in: ["Active", "On Leave"],
            },

          })
          .select("department");

        if (session) {

          query.session(session);

        }

        const employee = await query.lean();

        const clean = (value) =>
          String(value || "")
            .trim()
            .replace(/\s+/g, " ")
            .toLowerCase();

        if (
          !employee ||
          clean(employee.department) !==
            clean(name)
        ) {

          return {
            error:
              "Select an eligible employee of this department",
          };

        }

      }

      fields.headId = id;

    }

    return { fields };

  };

const Department = mongoose.model(
  "Department",
  departmentSchema
);

module.exports = Department;