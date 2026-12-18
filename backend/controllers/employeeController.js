const Employee = require("../models/Employee");

const Counter = require("../models/Counter");

// ========================================
// GENERATE AUTOMATIC EMPLOYEE ID
// ========================================

const generateEmployeeId = async () => {

  const counter = await Counter.findByIdAndUpdate(
    "employeeId",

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

  const employeeId =
    "EMP" + String(counter.sequence).padStart(3, "0");

  return employeeId;
};

// ========================================
// ADD EMPLOYEE
// POST /api/employees
// ACCESS: ADMIN AND HR
// ========================================

const addEmployee = async (req, res, next) => {
  try {

    // 1. Get employee information

    const {
      name,
      email,
      phone,
      gender,
      dateOfBirth,
      department,
      designation,
      salary,
      joiningDate,
      employmentType,
      workMode,
      status,
      address,
      profileImage,
      emergencyContact,
    } = req.body || {};

    // 2. Required fields validation

    const requiredTextFields = [
      name,
      email,
      phone,
      department,
      designation,
      joiningDate,
    ];

    const missingField = requiredTextFields.some(
      (field) =>
        typeof field !== "string" ||
        !field.trim()
    );

    if (
      missingField ||
      salary === undefined ||
      salary === null ||
      salary === ""
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Name, email, phone, department, designation, salary and joining date are required",
      });
    }

    // 3. Clean input

    const cleanName = name.trim();

    const cleanEmail = email.trim().toLowerCase();

    const cleanPhone = phone.trim();

    // 4. Name validation

    if (
      cleanName.length < 2 ||
      cleanName.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 100 characters",
      });
    }

    // 5. Email validation

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    // 6. Phone validation

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(cleanPhone)) {
      return res.status(400).json({
        success: false,

        message:
          "Please enter a valid 10-digit Indian mobile number",
      });
    }

    // 7. Salary validation

    if (
      !["number", "string"].includes(typeof salary) ||
      (typeof salary === "string" &&
        !/^\d+$/.test(salary.trim()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid salary",
      });
    }

    const monthlySalary = Number(salary);

    if (
      !Number.isSafeInteger(monthlySalary) ||
      monthlySalary < 0
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Salary must be a non-negative whole number",
      });
    }

    // 8. Joining date validation

    const validDate = (value) => {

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

    if (!validDate(joiningDate)) {
      return res.status(400).json({
        success: false,

        message:
          "Enter a valid joining date in YYYY-MM-DD format",
      });
    }

    // 9. Date of birth validation

    if (
      dateOfBirth &&
      (
        !validDate(dateOfBirth) ||
        new Date(dateOfBirth) > new Date() ||
        new Date(dateOfBirth) >= new Date(joiningDate)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid date of birth",
      });
    }

    // 10. Check duplicate employee email

    const existingEmployee = await Employee.findOne({
      email: cleanEmail,
    });

    if (existingEmployee) {
      return res.status(409).json({
        success: false,

        message:
          "An employee with this email already exists",
      });
    }

    // 11. Prepare employee information

    const employee = new Employee({

      // Temporary value for schema validation

      employeeId: "EMP000",

      name: cleanName,

      email: cleanEmail,

      phone: cleanPhone,

      gender,

      dateOfBirth: dateOfBirth || null,

      department: department.trim(),

      designation: designation.trim(),

      salary: monthlySalary,

      joiningDate,

      employmentType,

      workMode,

      status,

      address: {
        street: address?.street,
        city: address?.city,
        state: address?.state,
        country: address?.country,
        pinCode: address?.pinCode,
      },

      profileImage,

      emergencyContact: {
        name: emergencyContact?.name,

        relationship:
          emergencyContact?.relationship,

        phone: emergencyContact?.phone,
      },

      // Logged-in Admin or HR

      createdBy: req.user._id,
    });

    // 12. Validate employee before generating ID

    await employee.validate();

    // 13. Generate automatic employee ID

    employee.employeeId = await generateEmployeeId();

    // 14. Save employee in MongoDB

    await employee.save();

    // 15. Success response

    return res.status(201).json({
      success: true,

      message: "Employee added successfully",

      employee: {
        id: employee._id,

        employeeId: employee.employeeId,

        name: employee.name,

        email: employee.email,

        phone: employee.phone,

        department: employee.department,

        designation: employee.designation,

        salary: employee.salary,

        joiningDate: employee.joiningDate,

        employmentType: employee.employmentType,

        workMode: employee.workMode,

        status: employee.status,

        createdBy: employee.createdBy,

        createdAt: employee.createdAt,
      },
    });

  } catch (error) {

    // Duplicate database entry

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,

        message:
          "Employee ID or email already exists",
      });
    }

    // Schema validation error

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

    // Other errors

    next(error);
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
  addEmployee,
};