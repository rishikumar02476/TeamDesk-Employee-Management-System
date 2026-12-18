function employeeValidation(
  formData,
  employees,
  currentEmployee = null
) {

  const errors = {};

  const name = formData.name.trim();

  const email = formData.email.trim().toLowerCase();

  const phone = formData.phone.trim();

  const designation = formData.designation.trim();

  // Full Name Validation

  if (!name) {

    errors.name = "Full name is required.";

  } else if (name.length < 2) {

    errors.name = "Name must contain at least 2 characters.";

  } else if (!/^[\p{L}\p{M} .'-]+$/u.test(name)) {

    errors.name = "Please enter a valid name.";

  } else if (!/\p{L}/u.test(name)) {

    errors.name = "Name must contain letters.";

  }

  // Email Validation

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email) {

    errors.email = "Email address is required.";

  } else if (!emailRegex.test(email)) {

    errors.email = "Enter a valid email address.";

  } else {

    const emailExists = employees.some(

      (employee) =>

        employee.email.toLowerCase() === email &&

        employee.id !== currentEmployee?.id

    );

    if (emailExists) {

      errors.email = "This email is already registered.";

    }

  }

  // Phone Number Validation

  const phoneRegex = /^[6-9]\d{9}$/;

  const unchangedDemoPhone =
    currentEmployee &&
    phone === currentEmployee.phone &&
    /^X{6}\d{4}$/.test(phone);

  if (!phone) {

    errors.phone = "Phone number is required.";

  } else if (!unchangedDemoPhone && !phoneRegex.test(phone)) {

    errors.phone = "Enter a valid 10-digit Indian mobile number.";

  } else {

    const phoneExists = employees.some(

      (employee) =>

        employee.phone === phone &&

        employee.id !== currentEmployee?.id

    );

    if (phoneExists) {

      errors.phone = "This phone number already exists.";

    }

  }

  // Department Validation

  if (!formData.department) {

    errors.department = "Please select a department.";

  }

  // Designation Validation

  if (!designation) {

    errors.designation = "Designation is required.";

  } else if (designation.length < 2) {

    errors.designation = "Enter a valid designation.";

  }

  // Salary Validation

  const salary = Number(formData.salary);

  if (String(formData.salary).trim() === "") {

    errors.salary = "Salary is required.";

  } else if (!Number.isFinite(salary) || salary <= 0) {

    errors.salary = "Salary must be greater than zero.";

  } else if (!Number.isSafeInteger(salary)) {

    errors.salary = "Enter a valid salary in whole rupees.";

  }

  // Joining Date Validation

  if (!formData.joiningDate) {

    errors.joiningDate = "Joining date is required.";

  } else if (

    Number.isNaN(Date.parse(formData.joiningDate))

  ) {

    errors.joiningDate = "Please enter a valid date.";

  }

  // Status Validation

  if (!["Active", "Inactive", "On Leave"].includes(formData.status)) {

    errors.status = "Please select a valid status.";

  }

  return errors;
}

export default employeeValidation;