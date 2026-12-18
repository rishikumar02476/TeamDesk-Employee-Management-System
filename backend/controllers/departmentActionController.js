const mongoose = require("mongoose");

const Department = require("../models/Department");

const Employee = require("../models/Employee");

// ========================================
// DEPARTMENT ID FILTER
// ========================================

const getDepartmentFilter = (id) => {

  const cleanId = id.trim();

  // MongoDB ObjectId

  if (/^[a-fA-F0-9]{24}$/.test(cleanId)) {
    return {
      _id: cleanId,
    };
  }

  // Department ID

  if (/^DEP[0-9]{3,}$/i.test(cleanId)) {
    return {
      departmentId: cleanId.toUpperCase(),
    };
  }

  return null;
};

// ========================================
// NORMALIZE DEPARTMENT NAME
// ========================================

const normalizeName = (name) => {

  return name
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
};

// ========================================
// ESCAPE REGEX CHARACTERS
// ========================================

const escapeRegex = (value) => {

  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

// ========================================
// EMPLOYEE DEPARTMENT MATCHING
// ========================================

const departmentNameRegex = (name) => {

  const pattern = name
    .trim()
    .split(/\s+/)
    .map(escapeRegex)
    .join("\\s+");

  return new RegExp(
    "^\\s*" + pattern + "\\s*$",
    "i"
  );
};

// ========================================
// CUSTOM CONTROLLER ERROR
// ========================================

const createError = (
  statusCode,
  message,
  details = {}
) => {

  const error = new Error(message);

  error.statusCode = statusCode;

  error.details = details;

  return error;
};

// ========================================
// HANDLE CONTROLLER ERRORS
// ========================================

const handleError = (error, res, next) => {

  if (
    error.statusCode &&
    error.details
  ) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...error.details,
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,

      message:
        "Department name or code already exists",
    });
  }

  if (error.name === "ValidationError") {

    const errors = Object.values(
      error.errors
    ).map((item) => item.message);

    return res.status(400).json({
      success: false,

      message: "Department validation failed",

      errors,
    });
  }

  next(error);
};

// ========================================
// UPDATE DEPARTMENT
// PATCH /api/departments/:id
// ACCESS: ADMIN AND HR
// ========================================

const updateDepartment = async (req, res, next) => {
  try {

    const filter = getDepartmentFilter(
      req.params.id
    );

    if (!filter) {
      return res.status(400).json({
        success: false,
        message: "Invalid department ID",
      });
    }

    // Validate request body

    const body = req.body;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length === 0
    ) {
      return res.status(400).json({
        success: false,

        message: "Please provide department details",
      });
    }

    // Allowed update fields

    const allowedFields = [
      "color",
      "headId",
      "name",
      "code",
      "description",
      "location",
      "status",
    ];

    const invalidFields = Object.keys(body).filter(
      (field) => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,

        message: "Invalid or restricted fields",

        fields: invalidFields,
      });
    }

    // Validate field types

    for (const field of Object.keys(body)) {

      if (typeof body[field] !== "string") {
        return res.status(400).json({
          success: false,

          message: `Invalid ${field}`,
        });
      }
    }

    // Prepare updates

    const updates = {};

    // Department name

    if (body.name !== undefined) {

      const cleanName = body.name
        .trim()
        .replace(/\s+/g, " ");

      if (
        cleanName.length < 2 ||
        cleanName.length > 100
      ) {
        return res.status(400).json({
          success: false,

          message:
            "Department name must contain 2 to 100 characters",
        });
      }

      updates.name = cleanName;

      updates.normalizedName =
        normalizeName(cleanName);
    }

    // Department code

    if (body.code !== undefined) {

      const cleanCode = body.code
        .trim()
        .toUpperCase();

      if (!/^[A-Z0-9]{2,10}$/.test(cleanCode)) {
        return res.status(400).json({
          success: false,

          message:
            "Department code must contain 2 to 10 letters or numbers",
        });
      }

      updates.code = cleanCode;
    }

    // Description

    if (body.description !== undefined) {

      updates.description =
        body.description.trim();
    }

    // Location

    if (body.location !== undefined) {

      updates.location = body.location.trim();
    }

    // Status

    if (body.status !== undefined) {

      if (
        !["Active", "Inactive"].includes(
          body.status
        )
      ) {
        return res.status(400).json({
          success: false,

          message: "Invalid department status",
        });
      }

      updates.status = body.status;
    }

    updates.updatedBy = req.user._id;

    // ====================================
    // START MONGODB TRANSACTION
    // ====================================

    const result = await mongoose.connection.transaction(
      async (session) => {

        const department =
          await Department.findOne({

            ...filter,

            isDeleted: false,
          }).session(session);

        if (!department) {
          throw createError(
            404,
            "Department not found"
          );
        }

        const oldName = department.name;

        // Duplicate department check

        const duplicateConditions = [];

        if (updates.normalizedName !== undefined) {

          duplicateConditions.push({
            normalizedName: updates.normalizedName,
          });
        }

        if (updates.code !== undefined) {

          duplicateConditions.push({
            code: updates.code,
          });
        }

        if (duplicateConditions.length > 0) {

          const duplicate =
            await Department.findOne({

              _id: {
                $ne: department._id,
              },

              $or: duplicateConditions,

            }).session(session);

          if (duplicate) {
            throw createError(
              409,
              "Department name or code already exists"
            );
          }
        }

        // Update department

        const details =
          await Department.checkDetails(
            body,
            oldName,
            session
          );

        if (details.error) {

          throw createError(
            400,
            details.error
          );

        }

        department.set({
          ...updates,
          ...details.fields,
        });

        await department.save({
          session,
        });

        let updatedEmployees = 0;

        // Update linked employee records

        if (
          updates.name !== undefined &&
          oldName !== updates.name
        ) {

          const employeeUpdate =
            await Employee.updateMany(

              {
                department:
                  departmentNameRegex(oldName),
              },

              {
                $set: {
                  department: updates.name,

                  updatedBy: req.user._id,
                },

                $inc: {
                  __v: 1,
                },
              },

              {
                session,
                runValidators: true,
              }
            );

          updatedEmployees =
            employeeUpdate.modifiedCount;
        }

        return {
          department,
          updatedEmployees,
        };
      }
    );

    // ====================================
    // SUCCESS RESPONSE
    // ====================================

    return res.status(200).json({

      success: true,

      message: "Department updated successfully",

      updatedEmployees: result.updatedEmployees,

      department: result.department,
    });

  } catch (error) {

    return handleError(error, res, next);
  }
};

// ========================================
// SOFT DELETE DEPARTMENT
// DELETE /api/departments/:id
// ACCESS: ADMIN ONLY
// ========================================

const deleteDepartment = async (req, res, next) => {
  try {

    const filter = getDepartmentFilter(
      req.params.id
    );

    if (!filter) {
      return res.status(400).json({
        success: false,

        message: "Invalid department ID",
      });
    }

    const result =
      await mongoose.connection.transaction(
        async (session) => {

          const department =
            await Department.findOne({

              ...filter,

              isDeleted: false,

            }).session(session);

          if (!department) {
            throw createError(
              404,
              "Department not found or already deleted"
            );
          }

          // Check linked employees

          const employeeCount =
            await Employee.countDocuments({

              department:
                departmentNameRegex(department.name),

            }).session(session);

          if (employeeCount > 0) {
            throw createError(

              409,

              "Cannot delete department. Reassign linked employees first",

              {
                employeeCount,

                departmentName: department.name,
              }
            );
          }

          // Soft delete department

          department.isDeleted = true;

          department.deletedAt = new Date();

          department.deletedBy = req.user._id;

          department.updatedBy = req.user._id;

          await department.save({
            session,
          });

          return {
            departmentId: department.departmentId,

            name: department.name,

            deletedAt: department.deletedAt,
          };
        }
      );

    return res.status(200).json({

      success: true,

      message: "Department deleted successfully",

      department: result,
    });

  } catch (error) {

    return handleError(error, res, next);
  }
};

// ========================================
// GET DELETED DEPARTMENTS
// GET /api/departments/deleted
// ACCESS: ADMIN ONLY
// ========================================

const getDeletedDepartments = async (
  req,
  res,
  next
) => {
  try {

    const {
      page = "1",
      limit = "10",
    } = req.query;

    // Pagination validation

    if (
      typeof page !== "string" ||
      typeof limit !== "string" ||
      !/^[1-9]\d*$/.test(page) ||
      !/^[1-9]\d*$/.test(limit) ||
      Number(page) > 100000 ||
      Number(limit) > 100
    ) {
      return res.status(400).json({
        success: false,

        message: "Invalid page or limit",
      });
    }

    const pageNumber = Number(page);

    const limitNumber = Number(limit);

    const skip =
      (pageNumber - 1) * limitNumber;

    const filter = {
      isDeleted: true,
    };

    const [
      departments,
      totalDepartments,
    ] = await Promise.all([

      Department.find(filter)

        .select(
          "departmentId name code location " +
          "description status deletedAt deletedBy headId color"
        )

        .populate("deletedBy", "name role")

        .sort({
          deletedAt: -1,
          _id: -1,
        })

        .skip(skip)

        .limit(limitNumber)

        .lean(),

      Department.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(
      totalDepartments / limitNumber
    );

    return res.status(200).json({

      success: true,

      message:
        "Deleted departments fetched successfully",

      count: departments.length,

      pagination: {

        totalDepartments,

        currentPage: pageNumber,

        totalPages,

        limit: limitNumber,

        hasNextPage: pageNumber < totalPages,

        hasPreviousPage:
          pageNumber > 1 && totalPages > 0,
      },

      departments,
    });

  } catch (error) {

    return handleError(error, res, next);
  }
};

// ========================================
// RESTORE DEPARTMENT
// PATCH /api/departments/:id/restore
// ACCESS: ADMIN ONLY
// ========================================

const restoreDepartment = async (
  req,
  res,
  next
) => {
  try {

    const filter = getDepartmentFilter(
      req.params.id
    );

    if (!filter) {
      return res.status(400).json({

        success: false,

        message: "Invalid department ID",
      });
    }

    const department =
      await Department.findOneAndUpdate(

        {
          ...filter,

          isDeleted: true,
        },

        {
          $set: {

            isDeleted: false,

            deletedAt: null,

            deletedBy: null,

            updatedBy: req.user._id,
          },

          $inc: {
            __v: 1,
          },
        },

        {
          returnDocument: "after",

          runValidators: true,
        }
      );

    if (!department) {
      return res.status(404).json({

        success: false,

        message: "Deleted department not found",
      });
    }

    return res.status(200).json({

      success: true,

      message: "Department restored successfully",

      department,
    });

  } catch (error) {

    return handleError(error, res, next);
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
  updateDepartment,
  deleteDepartment,
  getDeletedDepartments,
  restoreDepartment,
};