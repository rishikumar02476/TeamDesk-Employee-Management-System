const Department = require("../models/Department");

const Employee = require("../models/Employee");

const Counter = require("../models/Counter");

// ========================================
// GENERATE DEPARTMENT ID
// ========================================

const generateDepartmentId = async () => {

  const counter = await Counter.findByIdAndUpdate(
    "departmentId",

    {
      $inc: {
        sequence: 1,
      },
    },

    {
      returnDocument: "after",
      upsert: true,
    }
  );

  return (
    "DEP" +
    String(counter.sequence).padStart(3, "0")
  );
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
// ESCAPE SEARCH CHARACTERS
// ========================================

const escapeRegex = (value) => {

  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );
};

// ========================================
// GET EMPLOYEE COUNTS
// ========================================

const getEmployeeCounts = async () => {

  const counts = await Employee.aggregate([

    {
      $match: {
        isDeleted: false,
      },
    },

    {
      $group: {

        _id: "$department",

        count: {
          $sum: 1,
        },
      },
    },
  ]);

  const countMap = new Map();

  for (const item of counts) {

    if (typeof item._id !== "string") {
      continue;
    }

    const key = normalizeName(item._id);

    countMap.set(
      key,
      (countMap.get(key) || 0) + item.count
    );
  }

  return countMap;
};

// ========================================
// ADD DEPARTMENT
// POST /api/departments
// ========================================

const addDepartment = async (req, res, next) => {
  try {

    const {
      name,
      code,
      description = "",
      location = "",
      status = "Active",
    } = req.body || {};

    // Required fields validation

    if (
      typeof name !== "string" ||
      typeof code !== "string" ||
      !name.trim() ||
      !code.trim()
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Department name and code are required",
      });
    }

    // Optional fields validation

    if (
      typeof description !== "string" ||
      typeof location !== "string" ||
      typeof status !== "string"
    ) {
      return res.status(400).json({
        success: false,

        message: "Invalid department details",
      });
    }

    // Clean input

    const cleanName = name
      .trim()
      .replace(/\s+/g, " ");

    const cleanCode = code.trim().toUpperCase();

    const normalizedName = normalizeName(cleanName);

    // Name validation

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

    // Code validation

    if (!/^[A-Z0-9]{2,10}$/.test(cleanCode)) {
      return res.status(400).json({
        success: false,

        message:
          "Department code must contain 2 to 10 letters or numbers",
      });
    }

    // Status validation

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        success: false,

        message: "Invalid department status",
      });
    }

    // Duplicate department checking

    const existingDepartment =
      await Department.findOne({

        $or: [
          {
            normalizedName,
          },

          {
            code: cleanCode,
          },
        ],
      });

    if (existingDepartment) {
      return res.status(409).json({
        success: false,

        message:
          "Department name or code already exists",
      });
    }

    // Prepare department

    const details =
      await Department.checkDetails(
        req.body,
        cleanName
      );

    if (details.error) {

      return res.status(400).json({
        success: false,
        message: details.error,
      });

    }

    const department = new Department({

      ...details.fields,

      departmentId: "DEP000",

      name: cleanName,

      normalizedName,

      code: cleanCode,

      description: description.trim(),

      location: location.trim(),

      status,

      createdBy: req.user._id,
    });

    // Validate before generating ID

    await department.validate();

    // Generate automatic department ID

    department.departmentId =
      await generateDepartmentId();

    // Save department

    await department.save();

    return res.status(201).json({

      success: true,

      message: "Department created successfully",

      department,
    });

  } catch (error) {

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,

        message:
          "Department name, code or ID already exists",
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
  }
};

// ========================================
// GET ALL DEPARTMENTS
// GET /api/departments
// ========================================

const getAllDepartments = async (req, res, next) => {
  try {

    const {
      search = "",
      status = "",
      page = "1",
      limit = "10",
    } = req.query;

    // Query validation

    if (
      [search, status, page, limit].some(
        (value) => typeof value !== "string"
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
      });
    }

    // Pagination validation

    if (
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

    // Base filter

    const filter = {
      isDeleted: false,
    };

    // Search department

    if (search.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search text is too long",
      });
    }

    if (search.trim()) {

      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      filter.$or = [

        {
          name: searchRegex,
        },

        {
          departmentId: searchRegex,
        },

        {
          code: searchRegex,
        },

        {
          location: searchRegex,
        },
      ];
    }

    // Status filter

    if (status) {

      if (!["Active", "Inactive"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid department status",
        });
      }

      filter.status = status;
    }

    // Fetch departments and employee counts

    const [
      departments,
      totalDepartments,
      employeeCounts,
    ] = await Promise.all([

      Department.find(filter)

        .select("-__v")

        .populate("createdBy", "name role")

        .sort({
          createdAt: -1,
          _id: -1,
        })

        .skip(skip)

        .limit(limitNumber)

        .lean(),

      Department.countDocuments(filter),

      getEmployeeCounts(),
    ]);

    // Add employee count to every department

    const departmentList = departments.map(
      (department) => {

        return {
          ...department,

          employeeCount:
            employeeCounts.get(
              normalizeName(department.name)
            ) || 0,
        };
      }
    );

    const totalPages = Math.ceil(
      totalDepartments / limitNumber
    );

    return res.status(200).json({

      success: true,

      message: "Departments fetched successfully",

      count: departmentList.length,

      pagination: {

        totalDepartments,

        totalPages,

        currentPage: pageNumber,

        limit: limitNumber,

        hasNextPage: pageNumber < totalPages,

        hasPreviousPage:
          pageNumber > 1 && totalPages > 0,
      },

      departments: departmentList,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET SINGLE DEPARTMENT
// GET /api/departments/:id
// ========================================

const getSingleDepartment = async (
  req,
  res,
  next
) => {
  try {

    const id = req.params.id.trim();

    const filter = {
      isDeleted: false,
    };

    // MongoDB ObjectId

    if (/^[a-fA-F0-9]{24}$/.test(id)) {

      filter._id = id;

    }

    // Department ID

    else if (/^DEP[0-9]{3,}$/i.test(id)) {

      filter.departmentId = id.toUpperCase();

    }

    else {

      return res.status(400).json({
        success: false,

        message: "Invalid department ID",
      });
    }

    const department = await Department.findOne(
      filter
    )

      .select("-__v")

      .populate("createdBy", "name role")

      .populate("updatedBy", "name role")

      .lean();

    if (!department) {
      return res.status(404).json({
        success: false,

        message: "Department not found",
      });
    }

    // Calculate employee count

    const employeeCounts = await getEmployeeCounts();

    const employeeCount =
      employeeCounts.get(
        normalizeName(department.name)
      ) || 0;

    return res.status(200).json({

      success: true,

      message: "Department fetched successfully",

      department: {
        ...department,

        employeeCount,
      },
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// GET DEPARTMENT STATISTICS
// GET /api/departments/stats
// ========================================

const getDepartmentStats = async (
  req,
  res,
  next
) => {
  try {

    const [
      departments,
      employeeCounts,
    ] = await Promise.all([

      Department.find({
        isDeleted: false,
      })

        .select("name departmentId status")

        .lean(),

      getEmployeeCounts(),
    ]);

    // Calculate department details

    const departmentDistribution = departments.map(
      (department) => {

        return {
          departmentId: department.departmentId,

          name: department.name,

          employeeCount:
            employeeCounts.get(
              normalizeName(department.name)
            ) || 0,
        };
      }
    );

    // Calculate total employees

    const totalEmployees = Array.from(
      employeeCounts.values()
    ).reduce(
      (total, count) => total + count,
      0
    );

    const assignedEmployees =
      departmentDistribution.reduce(
        (total, department) =>
          total + department.employeeCount,
        0
      );

    const activeDepartments = departments.filter(
      (department) =>
        department.status === "Active"
    ).length;

    const inactiveDepartments = departments.filter(
      (department) =>
        department.status === "Inactive"
    ).length;

    return res.status(200).json({

      success: true,

      message:
        "Department statistics fetched successfully",

      stats: {

        totalDepartments: departments.length,

        activeDepartments,

        inactiveDepartments,

        totalEmployees,

        assignedEmployees,

        unmatchedEmployees:
          totalEmployees - assignedEmployees,
      },

      departmentDistribution,
    });

  } catch (error) {
    next(error);
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
  addDepartment,
  getAllDepartments,
  getSingleDepartment,
  getDepartmentStats,
};