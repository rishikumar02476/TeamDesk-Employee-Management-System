import {
  useState,
  useEffect,
  useRef,
  useContext,
} from "react";

import {
  X,
  UserPlus,
  Save,
  Pencil,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import DepartmentContext from "../context/DepartmentContext";

import { useAuth } from "../context/AuthContext";

import {
  errorMessage,
} from "../services/employeeService";

function EmployeeFormModal({
  employee,
  onClose,
  onSave,
}) {
  const {
    departments,
    loading,
    error: departmentError,
    reloadDepartments,
  } = useContext(DepartmentContext);

  const { user } = useAuth();

  const dialogRef = useRef(null);

  const isEdit = Boolean(employee);

  const isAdmin =
    user?.role?.toLowerCase() === "admin";

  const allowSalary = !isEdit || isAdmin;

  const [saving, setSaving] = useState(false);

  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: employee?.name || "",
    email: employee?.email || "",
    phone: employee?.phone || "",
    department: employee?.department || "",
    designation: employee?.designation || "",
    salary: employee?.salary ?? "",
    joiningDate: employee?.joiningDate || "",
    status: employee?.status || "Active",
  });

  const activeDepartments = departments
    .filter((item) => item.status === "Active")
    .sort((a, b) => a.name.localeCompare(b.name));

  const hasExistingDepartment =
    isEdit &&
    employee.department &&
    !activeDepartments.some(
      (item) => item.name === employee.department
    );

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      server: "",
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving || loading || departmentError) {
      return;
    }

    const fields = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      department: formData.department.trim(),
      designation: formData.designation.trim(),
      joiningDate: formData.joiningDate,
      status: formData.status,
    };

    const validationErrors = {};

    if (
      fields.name.length < 2 ||
      fields.name.length > 100
    ) {
      validationErrors.name =
        "Enter a valid full name.";
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        fields.email
      )
    ) {
      validationErrors.email =
        "Enter a valid email address.";
    }

    if (!/^[6-9]\d{9}$/.test(fields.phone)) {
      validationErrors.phone =
        "Enter a valid Indian mobile number.";
    }

    const validDepartment = activeDepartments.some(
      (item) => item.name === fields.department
    );

    const unchangedDepartment =
      isEdit &&
      fields.department === employee.department;

    if (!validDepartment && !unchangedDepartment) {
      validationErrors.department =
        "Select an active department.";
    }

    if (!fields.designation) {
      validationErrors.designation =
        "Designation is required.";
    }

    if (!fields.joiningDate) {
      validationErrors.joiningDate =
        "Joining date is required.";
    }

    if (allowSalary) {
      const salary = String(formData.salary).trim();

      if (!salary && !isEdit) {
        validationErrors.salary =
          "Salary is required.";

      } else if (salary) {
        if (
          !/^\d+$/.test(salary) ||
          !Number.isSafeInteger(Number(salary))
        ) {
          validationErrors.salary =
            "Enter a valid whole number.";

        } else {
          fields.salary = Number(salary);
        }
      }
    }

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length) {
      const firstError =
        Object.keys(validationErrors)[0];

      event.currentTarget.elements
        .namedItem(firstError)
        ?.focus();

      return;
    }

    const payload = isEdit
      ? Object.fromEntries(
          Object.entries(fields).filter(
            ([key, value]) => employee[key] !== value
          )
        )
      : fields;

    if (!Object.keys(payload).length) {
      onClose();
      return;
    }

    try {
      setSaving(true);

      await onSave(payload);

      reloadDepartments();

      onClose();

    } catch (error) {
      setErrors({
        server: errorMessage(error),
      });

      setSaving(false);
    }
  }

  const labelStyle =
    "block text-sm font-semibold text-slate-700 mb-2";

  function fieldProps(field) {
    return {
      id: field,
      name: field,
      value: formData[field],
      onChange: handleChange,
      disabled: saving,

      className: `
        w-full bg-white border rounded-xl
        px-4 py-3 text-slate-800
        outline-none transition
        ${
          errors[field]
            ? "border-red-500 focus:ring-2 focus:ring-red-200"
            : "border-slate-300 focus:ring-2 focus:ring-blue-500"
        }
      `,
    };
  }

  function renderError(field) {
    if (!errors[field]) return null;

    return (
      <p className="flex items-center gap-2 text-red-600 text-sm mt-2">

        <AlertCircle size={15} />

        {errors[field]}

      </p>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="employee-form-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!saving) onClose();
      }}
      className="m-auto w-[95%] max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >

      {/* Header */}

      <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-6 border-b border-slate-200">

        <div className="flex items-center gap-4">

          <div
            className={`p-3 rounded-xl ${
              isEdit
                ? "bg-emerald-50 text-emerald-600"
                : "bg-blue-50 text-blue-600"
            }`}
          >

            {isEdit ? (
              <Pencil size={25} />
            ) : (
              <UserPlus size={25} />
            )}

          </div>

          <div>

            <h2
              id="employee-form-title"
              className="text-2xl font-bold text-slate-900"
            >
              {isEdit
                ? "Edit Employee"
                : "Add Employee"}
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              {isEdit
                ? "Update employee information."
                : "Enter new employee information."}
            </p>

          </div>

        </div>

        <button
          type="button"
          disabled={saving}
          onClick={onClose}
          aria-label="Close form"
          className="p-2 rounded-xl hover:bg-slate-100"
        >
          <X size={23} />
        </button>

      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="p-6"
      >

        {isEdit && (
          <div className="flex items-center gap-4 bg-slate-50 rounded-xl p-4 mb-6">

            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg ${employee.color}`}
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
        )}

        {errors.server && (
          <div
            role="alert"
            className="flex items-center gap-3 bg-red-50 text-red-700 border border-red-200 rounded-xl p-4 mb-5"
          >
            <AlertCircle size={21} />

            {errors.server}
          </div>
        )}

        {departmentError && (
          <div className="bg-red-50 text-red-700 p-4 mb-5 rounded-xl">

            <p>{departmentError}</p>

            <button
              type="button"
              onClick={reloadDepartments}
              className="font-semibold underline mt-2"
            >
              Retry
            </button>

          </div>
        )}

        {!loading &&
          !departmentError &&
          activeDepartments.length === 0 &&
          !isEdit && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 text-orange-700 mb-5">

              Create an active department first
              from the Departments page.

            </div>
          )}

        <h3 className="text-lg font-bold text-slate-900 mb-5">
          Personal Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label htmlFor="name" className={labelStyle}>
              Full Name *
            </label>

            <input
              {...fieldProps("name")}
              type="text"
              maxLength={100}
              placeholder="Enter full name"
            />

            {renderError("name")}
          </div>

          <div>
            <label htmlFor="email" className={labelStyle}>
              Email Address *
            </label>

            <input
              {...fieldProps("email")}
              type="email"
              placeholder="Enter work email"
            />

            {renderError("email")}
          </div>

          <div>
            <label htmlFor="phone" className={labelStyle}>
              Phone Number *
            </label>

            <input
              {...fieldProps("phone")}
              type="tel"
              maxLength={10}
              placeholder="Enter 10-digit number"
            />

            {renderError("phone")}
          </div>

          <div>
            <label
              htmlFor="joiningDate"
              className={labelStyle}
            >
              Joining Date *
            </label>

            <input
              {...fieldProps("joiningDate")}
              type="date"
            />

            {renderError("joiningDate")}
          </div>

        </div>

        <h3 className="text-lg font-bold text-slate-900 mt-8 mb-5">
          Employment Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>

            <label
              htmlFor="department"
              className={labelStyle}
            >
              Department *
            </label>

            <select
              {...fieldProps("department")}
              disabled={
                saving ||
                loading ||
                Boolean(departmentError)
              }
            >
              <option value="">
                {loading
                  ? "Loading departments..."
                  : "Select Department"}
              </option>

              {hasExistingDepartment && (
                <option value={employee.department}>
                  {employee.department} (Current)
                </option>
              )}

              {activeDepartments.map((item) => (
                <option
                  key={item.id}
                  value={item.name}
                >
                  {item.name} ({item.code})
                </option>
              ))}
            </select>

            {renderError("department")}

          </div>

          <div>
            <label
              htmlFor="designation"
              className={labelStyle}
            >
              Designation *
            </label>

            <input
              {...fieldProps("designation")}
              type="text"
              maxLength={100}
              placeholder="Enter designation"
            />

            {renderError("designation")}
          </div>

          {allowSalary && (
            <div>

              <label
                htmlFor="salary"
                className={labelStyle}
              >
                Monthly Salary (₹) {isEdit ? "" : "*"}
              </label>

              <input
                {...fieldProps("salary")}
                type="number"
                min="0"
                step="1"
                placeholder={
                  isEdit
                    ? "Leave blank to keep current salary"
                    : "Enter monthly salary"
                }
              />

              {renderError("salary")}

            </div>
          )}

          <div>

            <label
              htmlFor="status"
              className={labelStyle}
            >
              Employee Status *
            </label>

            <select {...fieldProps("status")}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="On Leave">On Leave</option>
              <option value="Resigned">Resigned</option>
              <option value="Terminated">Terminated</option>
            </select>

          </div>

        </div>

        <div className="flex flex-wrap justify-end gap-4 mt-8 pt-5 border-t border-slate-200">

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="px-6 py-3 border border-slate-300 rounded-xl text-slate-700 font-medium hover:bg-slate-100"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              saving ||
              loading ||
              Boolean(departmentError) ||
              (!isEdit &&
                activeDepartments.length === 0)
            }
            className={`flex items-center gap-2 px-6 py-3 text-white rounded-xl font-medium transition shadow-md disabled:opacity-50 ${
              isEdit
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {saving ? (
              <LoaderCircle
                size={19}
                className="animate-spin"
              />
            ) : (
              <Save size={19} />
            )}

            {saving
              ? "Saving..."
              : isEdit
              ? "Update Employee"
              : "Save Employee"}
          </button>

        </div>

      </form>

    </dialog>
  );
}

export default EmployeeFormModal;