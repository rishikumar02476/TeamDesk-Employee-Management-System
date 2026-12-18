const Employee = require("../models/Employee");

// ========================================
// EMPLOYEE ID FILTER
// ========================================

const getEmployeeFilter = (id) => {

  const cleanId = id.trim();

  // MongoDB ObjectId

  if (/^[a-fA-F0-9]{24}$/.test(cleanId)) {
    return {
      _id: cleanId,
    };
  }

  // Company Employee ID

  if (/^EMP[0-9]{3,}$/i.test(cleanId)) {
    return {
      employeeId: cleanId.toUpperCase(),
    };
  }

  return null;
};

// ========================================
// DATE VALIDATION
// ========================================

const isValidDate = (value) => {

  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(value);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

// ========================================
// UPDATE EMPLOYEE
// PATCH /api/employees/:id
// ACCESS: ADMIN AND HR
// ========================================

const updateEmployee = async (req, res, next) => {
  try {

    const filter = getEmployeeFilter(req.params.id);

    if (!filter) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await Employee.findOne({
      ...filter,
      isDeleted: false,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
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
        message: "Please provide employee details",
      });
    }

    // Allowed fields

    const allowedFields = [
      "name",
      "email",
      "phone",
      "gender",
      "dateOfBirth",
      "department",
      "designation",
      "salary",
      "joiningDate",
      "employmentType",
      "workMode",
      "status",
      "address",
      "profileImage",
      "emergencyContact",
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

    // Salary update permission

    if (
      body.salary !== undefined &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only Admin can update salary",
      });
    }

    const updates = {};

    // Text fields

    const textFields = [
      "name",
      "email",
      "phone",
      "gender",
      "department",
      "designation",
      "employmentType",
      "workMode",
      "status",
      "profileImage",
    ];

    for (const field of textFields) {

      if (body[field] !== undefined) {

        if (typeof body[field] !== "string") {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field}`,
          });
        }

        updates[field] = body[field].trim();
      }
    }

    // Email validation

    if (updates.email !== undefined) {

      updates.email = updates.email.toLowerCase();

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(updates.email)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email address",
        });
      }

      const duplicateEmployee = await Employee.findOne({
        email: updates.email,

        _id: {
          $ne: employee._id,
        },
      });

      if (duplicateEmployee) {
        return res.status(409).json({
          success: false,
          message: "Email already belongs to another employee",
        });
      }
    }

    // Phone validation

    if (
      updates.phone !== undefined &&
      !/^[6-9]\d{9}$/.test(updates.phone)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid Indian mobile number",
      });
    }

    // Salary validation

    if (body.salary !== undefined) {

      if (
        !["number", "string"].includes(
          typeof body.salary
        ) ||
        (
          typeof body.salary === "string" &&
          !/^\d+$/.test(body.salary.trim())
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid salary",
        });
      }

      const salary = Number(body.salary);

      if (
        !Number.isSafeInteger(salary) ||
        salary < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Salary must be a non-negative whole number",
        });
      }

      updates.salary = salary;
    }

    // Joining date validation

    if (body.joiningDate !== undefined) {

      if (!isValidDate(body.joiningDate)) {
        return res.status(400).json({
          success: false,
          message: "Invalid joining date",
        });
      }

      updates.joiningDate = new Date(
        body.joiningDate
      );
    }

    // Date of birth validation

    if (body.dateOfBirth !== undefined) {

      if (body.dateOfBirth === null) {

        updates.dateOfBirth = null;

      } else {

        if (
          !isValidDate(body.dateOfBirth) ||
          new Date(body.dateOfBirth) > new Date()
        ) {
          return res.status(400).json({
            success: false,
            message: "Invalid date of birth",
          });
        }

        updates.dateOfBirth = new Date(
          body.dateOfBirth
        );
      }
    }

    // Compare joining date and birth date

    const finalJoiningDate =
      updates.joiningDate || employee.joiningDate;

    const finalBirthDate =
      updates.dateOfBirth !== undefined
        ? updates.dateOfBirth
        : employee.dateOfBirth;

    if (
      finalBirthDate &&
      finalBirthDate >= finalJoiningDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Date of birth must be before joining date",
      });
    }

    // Address and emergency contact update

    const nestedFields = {
      address: [
        "street",
        "city",
        "state",
        "country",
        "pinCode",
      ],

      emergencyContact: [
        "name",
        "relationship",
        "phone",
      ],
    };

    for (const [group, fields] of Object.entries(
      nestedFields
    )) {

      if (body[group] !== undefined) {

        const groupData = body[group];

        if (
          !groupData ||
          typeof groupData !== "object" ||
          Array.isArray(groupData)
        ) {
          return res.status(400).json({
            success: false,
            message: `Invalid ${group} details`,
          });
        }

        for (const key of Object.keys(groupData)) {

          if (
            !fields.includes(key) ||
            typeof groupData[key] !== "string"
          ) {
            return res.status(400).json({
              success: false,
              message: `Invalid field in ${group}`,
            });
          }

          updates[`${group}.${key}`] =
            groupData[key].trim();
        }
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid changes provided",
      });
    }

    // Track who updated employee

    updates.updatedBy = req.user._id;

    // Update employee

    const updateQuery = Employee.findOneAndUpdate(
      {
        _id: employee._id,
        isDeleted: false,
        __v: employee.__v,
      },

      {
        $set: updates,
        $inc: { __v: 1 },
      },

      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    // Only admin can receive salary

    if (req.user.role === "admin") {
      updateQuery.select("+salary");
    }

    const updatedEmployee = await updateQuery;

    if (!updatedEmployee) {
      return res.status(409).json({
        success: false,
        message: "Employee changed. Refresh and try again",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      employee: updatedEmployee,
    });

  } catch (error) {

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Employee email already exists",
      });
    }

    if (error.name === "ValidationError") {

      const errors = Object.values(
        error.errors
      ).map((item) => item.message);

      return res.status(400).json({
        success: false,
        message: "Employee validation failed",
        errors,
      });
    }

    next(error);
  }
};

// ========================================
// SOFT DELETE EMPLOYEE
// DELETE /api/employees/:id
// ACCESS: ADMIN ONLY
// ========================================

const deleteEmployee = async (req, res, next) => {
  try {

    const filter = getEmployeeFilter(req.params.id);

    if (!filter) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await Employee.findOneAndUpdate(
      {
        ...filter,
        isDeleted: false,
      },

      {
        $set: {
          isDeleted: true,
          deletedAt: new Date(),
          deletedBy: req.user._id,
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
    ).select("employeeId name deletedAt");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found or already deleted",
      });
    }

    return res.status(200).json({
      success: true,

      message: "Employee deleted successfully",

      employee: {
        employeeId: employee.employeeId,
        name: employee.name,
        deletedAt: employee.deletedAt,
      },
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET DELETED EMPLOYEES
// GET /api/employees/deleted
// ACCESS: ADMIN ONLY
// ========================================

const getDeletedEmployees = async (req, res, next) => {
  try {

    const {
      page = "1",
      limit = "10",
    } = req.query;

    if (
      typeof page !== "string" ||
      typeof limit !== "string" ||
      !/^[1-9]\d*$/.test(page) ||
      !/^[1-9]\d*$/.test(limit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const pageNumber = Number(page);

    const limitNumber = Number(limit);

    if (
      pageNumber > 100000 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Page or limit is too large",
      });
    }

    const skip = (pageNumber - 1) * limitNumber;

    const filter = {
      isDeleted: true,
    };

    const [employees, totalEmployees] =
      await Promise.all([

        Employee.find(filter)

          .select(
            "employeeId name email department " +
            "designation deletedAt deletedBy"
          )

          .populate("deletedBy", "name role")

          .sort({
            deletedAt: -1,
            _id: -1,
          })

          .skip(skip)

          .limit(limitNumber)

          .lean(),

        Employee.countDocuments(filter),
      ]);

    return res.status(200).json({
      success: true,

      message: "Deleted employees fetched successfully",

      count: employees.length,

      pagination: {
        totalEmployees,

        currentPage: pageNumber,

        totalPages: Math.ceil(
          totalEmployees / limitNumber
        ),

        limit: limitNumber,
      },

      employees,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// RESTORE EMPLOYEE
// PATCH /api/employees/:id/restore
// ACCESS: ADMIN ONLY
// ========================================

const restoreEmployee = async (req, res, next) => {
  try {

    const filter = getEmployeeFilter(req.params.id);

    if (!filter) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await Employee.findOneAndUpdate(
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
    ).select(
      "employeeId name department designation status"
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Deleted employee not found",
      });
    }

    return res.status(200).json({
      success: true,

      message: "Employee restored successfully",

      employee,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
  updateEmployee,
  deleteEmployee,
  getDeletedEmployees,
  restoreEmployee,
};