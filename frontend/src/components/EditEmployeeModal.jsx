import { useState, useEffect, useRef } from "react";
import { X, Pencil, Save } from "lucide-react";

function EditEmployeeModal({
  employee,
  employees,
  onClose,
  onUpdate,
}) {

  const dialogRef = useRef(null);

  const [formData, setFormData] = useState({
    ...employee,
  });

  const [error, setError] = useState("");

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

  // Update Employee

  function handleSubmit(e) {

    e.preventDefault();

    const email = formData.email.trim().toLowerCase();

    const emailExists = employees.some(
      (item) =>
        item.email.toLowerCase() === email &&
        item.id !== employee.id
    );

    if (emailExists) {
      setError("This email is already used by another employee.");
      return;
    }

    if (
      !formData.name.trim() ||
      !formData.designation.trim()
    ) {
      setError("Please enter valid employee details.");
      return;
    }

    const avatar = formData.name
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    const updatedEmployee = {
      ...formData,
      id: employee.id,
      name: formData.name.trim(),
      designation: formData.designation.trim(),
      email,
      salary: Number(formData.salary),
      avatar,
    };

    onUpdate(updatedEmployee);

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
      aria-labelledby="edit-title"
      className="m-auto w-[95%] max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >

      {/* Modal Header */}

      <div className="flex items-center justify-between p-6 border-b border-slate-200">

        <div className="flex items-center gap-4">

          <div className="bg-emerald-50 p-3 rounded-xl">

            <Pencil
              size={25}
              className="text-emerald-600"
            />

          </div>

          <div>

            <h2
              id="edit-title"
              className="text-2xl font-bold text-slate-900"
            >
              Edit Employee
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Update employee information
            </p>

          </div>

        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close edit form"
          className="p-2 hover:bg-slate-100 rounded-xl cursor-pointer"
        >
          <X size={24} />
        </button>

      </div>

      <form onSubmit={handleSubmit} className="p-6">

        {/* Employee Preview */}

        <div className="flex items-center gap-4 bg-slate-50 rounded-xl p-4 mb-6">

          <div
            className={`
              w-14 h-14 rounded-full
              flex items-center justify-center
              font-bold text-lg
              ${employee.color}
            `}
          >
            {employee.avatar}
          </div>

          <div>

            <h3 className="font-bold text-lg text-slate-900">
              {employee.name}
            </h3>

            <p className="text-sm text-slate-500">
              {employee.id}
            </p>

          </div>

        </div>

        {error && (

          <div
            role="alert"
            className="bg-red-50 text-red-700 p-4 rounded-xl mb-5"
          >
            {error}
          </div>

        )}

        {/* Personal Information */}

        <h3 className="text-lg font-semibold text-slate-900 mb-5">
          Personal Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>

            <label htmlFor="edit-name" className={labelStyle}>
              Full Name
            </label>

            <input
              id="edit-name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={inputStyle}
              required
            />

          </div>

          <div>

            <label htmlFor="edit-email" className={labelStyle}>
              Email Address
            </label>

            <input
              id="edit-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={inputStyle}
              required
            />

          </div>

          <div>

            <label htmlFor="edit-phone" className={labelStyle}>
              Phone Number
            </label>

            <input
              id="edit-phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              maxLength={10}
              pattern={
                formData.phone === employee.phone
                  ? undefined
                  : "[0-9]{10}"
              }
              title="Enter a 10-digit phone number"
              className={inputStyle}
              required
            />

          </div>

          <div>

            <label htmlFor="edit-date" className={labelStyle}>
              Joining Date
            </label>

            <input
              id="edit-date"
              type="date"
              name="joiningDate"
              value={formData.joiningDate}
              onChange={handleChange}
              className={inputStyle}
              required
            />

          </div>

        </div>

        {/* Professional Information */}

        <h3 className="text-lg font-semibold text-slate-900 mt-8 mb-5">
          Employment Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>

            <label htmlFor="edit-department" className={labelStyle}>
              Department
            </label>

            <select
              id="edit-department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              className={inputStyle}
              required
            >

              <option value="Engineering">Engineering</option>
              <option value="Human Resources">Human Resources</option>
              <option value="Finance">Finance</option>
              <option value="Marketing">Marketing</option>
              <option value="Sales">Sales</option>
              <option value="Design">Design</option>

            </select>

          </div>

          <div>

            <label htmlFor="edit-designation" className={labelStyle}>
              Designation
            </label>

            <input
              id="edit-designation"
              type="text"
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              className={inputStyle}
              required
            />

          </div>

          <div>

            <label htmlFor="edit-salary" className={labelStyle}>
              Monthly Salary (₹)
            </label>

            <input
              id="edit-salary"
              type="number"
              name="salary"
              value={formData.salary}
              onChange={handleChange}
              min="1"
              step="1"
              className={inputStyle}
              required
            />

          </div>

          <div>

            <label htmlFor="edit-status" className={labelStyle}>
              Employee Status
            </label>

            <select
              id="edit-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className={inputStyle}
            >

              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="On Leave">On Leave</option>

            </select>

          </div>

        </div>

        {/* Action Buttons */}

        <div className="flex flex-wrap justify-end gap-4 mt-8 pt-5 border-t border-slate-200">

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 border border-slate-300 rounded-xl text-slate-700 font-medium hover:bg-slate-100 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition shadow-md cursor-pointer"
          >

            <Save size={19} />

            Update Employee

          </button>

        </div>

      </form>

    </dialog>

  );
}

export default EditEmployeeModal;