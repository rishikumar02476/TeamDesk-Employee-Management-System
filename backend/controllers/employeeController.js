const Employee = require("../models/Employee");

const Counter = require("../models/Counter");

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

const addEmployee = async (req, res, next) => {
  try {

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

    const cleanName = name.trim();

    const cleanEmail = email.trim().toLowerCase();

    const cleanPhone = phone.trim();

    if (
      cleanName.length < 2 ||
      cleanName.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 100 characters",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    const phoneRegex = /^[6-9]\d{9}$/;

    if (!phoneRegex.test(cleanPhone)) {
      return res.status(400).json({
        success: false,

        message:
          "Please enter a valid 10-digit Indian mobile number",
      });
    }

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

    const employee = new Employee({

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

      createdBy: req.user._id,
    });

    await employee.validate();

    employee.employeeId = await generateEmployeeId();

    await employee.save();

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

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,

        message:
          "Employee ID or email already exists",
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

module.exports = {
  addEmployee,
};