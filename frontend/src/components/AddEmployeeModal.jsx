import { useState, useEffect, useRef } from "react";
import { X, UserPlus, Save } from "lucide-react";

function AddEmployeeModal({ onClose, onAdd, employees }) {

  const dialogRef = useRef(null);

  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    designation: "",
    salary: "",
    joiningDate: "",
    status: "Active",
  });

  useEffect(() => {

    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {
      dialog.close();
    };

  }, []);

  // Handle Input Changes

  function handleChange(e) {

    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  // Handle Form Submission

  function handleSubmit(e) {

    e.preventDefault();

    const email = formData.email.trim().toLowerCase();

    const emailExists = employees.some(
      (employee) => employee.email.toLowerCase() === email
    );

    if (emailExists) {
      setError("Employee email already exists.");
      return;
    }

    if (!formData.name.trim() || !formData.designation.trim()) {
      setError("Please enter a valid name and designation.");
      return;
    }

    // Generate Employee ID

    const highestId = employees.reduce(
      (max, employee) =>
        Math.max(max, Number(employee.id.replace("EMP", ""))),
      0
    );

    const employeeId =
      "EMP" + String(highestId + 1).padStart(3, "0");

    // Generate Avatar

    const avatar = formData.name
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    // Create Employee Object

    const newEmployee = {
      ...formData,
      id: employeeId,
      name: formData.name.trim(),
      email: email,
      designation: formData.designation.trim(),
      salary: Number(formData.salary),
      avatar: avatar,
      color: "bg-blue-100 text-blue-700",
    };

    onAdd(newEmployee);

    onClose();
  }

  const inputStyle =
    "w-full border border-slate-300 rounded-xl px-4 py-3 text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white";

  const labelStyle =
    "block text-sm font-semibold text-slate-700 mb-2";

  return (

    <dialog
      ref={dialogRef}
      onCancel={onClose}
      aria-labelledby="modal-title"
      className="m-auto w-[95%] max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >

      {/* Modal Header */}

      <div className="flex items-center justify-between p-6 border-b border-slate-200">

        <div className="flex items-center gap-4">

          <div className="bg-blue-50 p-3 rounded-xl">

            <UserPlus
              size={26}
              className="text-blue-600"
            />

          </div>

          <div>

            <h2
              id="modal-title"
              className="text-2xl font-bold text-slate-900"
            >
              Add Employee
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Enter the new employee's information.
            </p>

          </div>

        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close form"
          className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer"
        >

          <X size={24} />

        </button>

      </div>

      {/* Employee Form */}

      <form onSubmit={handleSubmit} className="p-6">

        {error && (

          <div
            role="alert"
            className="bg-red-50 text-red-700 p-4 rounded-xl mb-5"
          >
            {error}
          </div>

        )}

        <h3 className="text-lg font-semibold text-slate-900 mb-5">
          Personal Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Full Name */}

          <div>

            <label htmlFor="name" className={labelStyle}>
              Full Name *
            </label>

            <input
              id="name"
              type="text"
              name="name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={handleChange}
              className={inputStyle}
              required
            />

          </div>

          {/* Email */}

          <div>

            <label htmlFor="email" className={labelStyle}>
              Email Address *
            </label>

            <input
              id="email"
              type="email"
              name="email"
              placeholder="employee@example.com"
              value={formData.email}
              onChange={handleChange}
              className={inputStyle}
              required
            />

          </div>

          {/* Phone */}

          <div>

            <label htmlFor="phone" className={labelStyle}>
              Phone Number *
            </label>

            <input
              id="phone"
              type="tel"
              name="phone"
              placeholder="Enter 10-digit number"
              value={formData.phone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              maxLength={10}
              className={inputStyle}
              required
            />

          </div>

          {/* Joining Date */}

          <div>

            <label htmlFor="joiningDate" className={labelStyle}>
              Joining Date *
            </label>

            <input
              id="joiningDate"
              type="date"
              name="joiningDate"
              value={formData.joiningDate}
              onChange={handleChange}
              className={inputStyle}
              required
            />

          </div>

        </div>

        {/* Professional Details */}

        <h3 className="text-lg font-semibold text-slate-900 mt-8 mb-5">
          Employment Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Department */}

          <div>

            <label htmlFor="department" className={labelStyle}>
              Department *
            </label>

            <select
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              className={inputStyle}
              required
            >

              <option value="">Select Department</option>
              <option value="Engineering">Engineering</option>
              <option value="Human Resources">Human Resources</option>
              <option value="Finance">Finance</option>
              <option value="Marketing">Marketing</option>
              <option value="Sales">Sales</option>
              <option value="Design">Design</option>

            </select>

          </div>

          {/* Designation */}

          <div>

            <label htmlFor="designation" className={labelStyle}>
              Designation *
            </label>

            <input
              id="designation"
              type="text"
              name="designation"
              placeholder="Full Stack Developer"
              value={formData.designation}
              onChange={handleChange}
              className={inputStyle}
              required
            />

          </div>

          {/* Salary */}

          <div>

            <label htmlFor="salary" className={labelStyle}>
              Monthly Salary (₹) *
            </label>

            <input
              id="salary"
              type="number"
              name="salary"
              placeholder="Enter monthly salary"
              value={formData.salary}
              onChange={handleChange}
              min="1"
              step="1"
              className={inputStyle}
              required
            />

          </div>

          {/* Status */}

          <div>

            <label htmlFor="status" className={labelStyle}>
              Employee Status *
            </label>

            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className={inputStyle}
              required
            >

              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="On Leave">On Leave</option>

            </select>

          </div>

        </div>

        {/* Footer Buttons */}

        <div className="flex justify-end gap-4 mt-8 pt-5 border-t border-slate-200">

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 border border-slate-300 rounded-xl text-slate-700 font-medium hover:bg-slate-100 cursor-pointer transition"
          >

            Cancel

          </button>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 cursor-pointer transition shadow-md"
          >

            <Save size={19} />

            Save Employee

          </button>

        </div>

      </form>

    </dialog>

  );
}

export default AddEmployeeModal;