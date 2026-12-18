const Employee = require("../models/Employee");



const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};



const getAllEmployees = async (req, res, next) => {
  try {

    // 1. Get query parameters

    const {
      search = "",
      department = "",
      status = "",
      workMode = "",
      employmentType = "",
      page = "1",
      limit = "10",
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    // 2. Validate query parameters

    const queryValues = [
      search,
      department,
      status,
      workMode,
      employmentType,
      page,
      limit,
      sortBy,
      order,
    ];

    if (
      queryValues.some(
        (value) => typeof value !== "string"
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
      });
    }

    // 3. Pagination validation

    if (
      !/^[1-9]\d*$/.test(page) ||
      !/^[1-9]\d*$/.test(limit)
    ) {
      return res.status(400).json({
        success: false,
        message: "Page and limit must be positive integers",
      });
    }

    const pageNumber = Number(page);

    const limitNumber = Number(limit);

    if (
      !Number.isSafeInteger(pageNumber) ||
      pageNumber > 100000 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit. Maximum limit is 100",
      });
    }

    const skip = (pageNumber - 1) * limitNumber;

    // 4. Base filter

    const filter = {
      isDeleted: false,
    };

    // 5. Search functionality

    const cleanSearch = search.trim();

    if (cleanSearch.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search text is too long",
      });
    }

    if (cleanSearch) {

      const searchRegex = new RegExp(
        escapeRegex(cleanSearch),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { employeeId: searchRegex },
        { designation: searchRegex },
      ];
    }

    // 6. Department filter

    if (department.trim()) {

      filter.department = department.trim();

    }

    // 7. Status filter

    const allowedStatuses = [
      "Active",
      "Inactive",
      "On Leave",
      "Resigned",
      "Terminated",
    ];

    if (status) {

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid employee status",
        });
      }

      filter.status = status;
    }

    // 8. Work mode filter

    const allowedWorkModes = [
      "Onsite",
      "Remote",
      "Hybrid",
    ];

    if (workMode) {

      if (!allowedWorkModes.includes(workMode)) {
        return res.status(400).json({
          success: false,
          message: "Invalid work mode",
        });
      }

      filter.workMode = workMode;
    }

    // 9. Employment type filter

    const allowedEmploymentTypes = [
      "Full Time",
      "Part Time",
      "Internship",
      "Contract",
      "Trainee",
    ];

    if (employmentType) {

      if (
        !allowedEmploymentTypes.includes(employmentType)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid employment type",
        });
      }

      filter.employmentType = employmentType;
    }

    // 10. Sorting validation

    const allowedSortFields = [
      "name",
      "employeeId",
      "department",
      "designation",
      "joiningDate",
      "createdAt",
      "status",
    ];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sorting field",
      });
    }

    if (!["asc", "desc"].includes(order)) {
      return res.status(400).json({
        success: false,
        message: "Order must be asc or desc",
      });
    }

    const sortOrder = order === "asc" ? 1 : -1;

    const sortOptions = {
      [sortBy]: sortOrder,
      _id: sortOrder,
    };

    // 11. Fetch employees and count

    const [employees, totalEmployees] =
      await Promise.all([

        Employee.find(filter)

          .select(
            "employeeId name email phone department " +
            "designation joiningDate employmentType " +
            "workMode status profileImage createdAt"
          )

          .sort(sortOptions)

          .skip(skip)

          .limit(limitNumber)

          .lean(),

        Employee.countDocuments(filter),
      ]);

    // 12. Calculate pagination

    const totalPages = Math.ceil(
      totalEmployees / limitNumber
    );

    // 13. Send response

    return res.status(200).json({
      success: true,

      message: "Employees fetched successfully",

      count: employees.length,

      pagination: {
        totalEmployees,

        totalPages,

        currentPage: pageNumber,

        limit: limitNumber,

        hasNextPage: pageNumber < totalPages,

        hasPreviousPage:
          pageNumber > 1 && totalPages > 0,
      },

      employees,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET SINGLE EMPLOYEE
// GET /api/employees/:id
// ACCESS: ADMIN AND HR
// ========================================

const getSingleEmployee = async (req, res, next) => {
  try {

    const { id } = req.params;

    const cleanId = id.trim();

    // Base filter

    const filter = {
      isDeleted: false,
    };

    // Search using MongoDB ObjectId

    if (/^[a-fA-F0-9]{24}$/.test(cleanId)) {

      filter._id = cleanId;

    }

    // Search using Employee ID

    else if (/^EMP[0-9]{3,}$/i.test(cleanId)) {

      filter.employeeId = cleanId.toUpperCase();

    }

    // Invalid ID

    else {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    // Find employee

    const employee = await Employee.findOne(filter)

      .select(
        "employeeId name email phone gender dateOfBirth " +
        "department designation joiningDate employmentType " +
        "workMode status address profileImage " +
        "emergencyContact createdAt updatedAt createdBy"
      )

      .populate("createdBy", "name role")

      .lean();

    // Check employee exists

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Send response

    return res.status(200).json({
      success: true,

      message: "Employee details fetched successfully",

      employee,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET EMPLOYEE STATISTICS
// GET /api/employees/stats
// ACCESS: ADMIN AND HR
// ========================================

const getEmployeeStats = async (req, res, next) => {
  try {

    const [stats] = await Employee.aggregate([

      // Ignore deleted employees

      {
        $match: {
          isDeleted: false,
        },
      },

      // Calculate statistics

      {
        $group: {
          _id: null,

          totalEmployees: {
            $sum: 1,
          },

          activeEmployees: {
            $sum: {
              $cond: [
                { $eq: ["$status", "Active"] },
                1,
                0,
              ],
            },
          },

          inactiveEmployees: {
            $sum: {
              $cond: [
                { $eq: ["$status", "Inactive"] },
                1,
                0,
              ],
            },
          },

          onLeaveEmployees: {
            $sum: {
              $cond: [
                { $eq: ["$status", "On Leave"] },
                1,
                0,
              ],
            },
          },

          resignedEmployees: {
            $sum: {
              $cond: [
                { $eq: ["$status", "Resigned"] },
                1,
                0,
              ],
            },
          },

          terminatedEmployees: {
            $sum: {
              $cond: [
                { $eq: ["$status", "Terminated"] },
                1,
                0,
              ],
            },
          },

          remoteEmployees: {
            $sum: {
              $cond: [
                { $eq: ["$workMode", "Remote"] },
                1,
                0,
              ],
            },
          },

          onsiteEmployees: {
            $sum: {
              $cond: [
                { $eq: ["$workMode", "Onsite"] },
                1,
                0,
              ],
            },
          },

          hybridEmployees: {
            $sum: {
              $cond: [
                { $eq: ["$workMode", "Hybrid"] },
                1,
                0,
              ],
            },
          },
        },
      },

      // Remove internal ID

      {
        $project: {
          _id: 0,
        },
      },
    ]);

    return res.status(200).json({
      success: true,

      message: "Employee statistics fetched successfully",

      stats: stats || {
        totalEmployees: 0,
        activeEmployees: 0,
        inactiveEmployees: 0,
        onLeaveEmployees: 0,
        resignedEmployees: 0,
        terminatedEmployees: 0,
        remoteEmployees: 0,
        onsiteEmployees: 0,
        hybridEmployees: 0,
      },
    });

  } catch (error) {
    next(error);
  }
};


module.exports = {
  getAllEmployees,
  getSingleEmployee,
  getEmployeeStats,
};