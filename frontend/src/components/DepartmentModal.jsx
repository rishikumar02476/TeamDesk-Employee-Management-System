import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  Building2,
  X,
  Save,
  LoaderCircle,
  CircleAlert,
} from "lucide-react";

import {
  getDepartmentError,
} from "../services/departmentService";

function DepartmentModal({
  department,
  employees = [],
  onClose,
  onSave,
}) {

  const dialogRef = useRef(null);

  const isEdit = Boolean(department);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [form, setForm] = useState({

    name: department?.name || "",

    code: department?.code || "",

    description: department?.description || "",

    location: department?.location || "",

    status: department?.status || "Active",

    headId: department?.headId || "",

    color: department?.color || "blue",

  });

  const colors = [
    ["blue", "bg-blue-600"],
    ["purple", "bg-purple-600"],
    ["emerald", "bg-emerald-600"],
    ["orange", "bg-orange-500"],
    ["pink", "bg-pink-500"],
    ["cyan", "bg-cyan-600"],
  ];

  useEffect(() => {

    const dialog = dialogRef.current;

    dialog.showModal();

    return () => dialog.close();

  }, []);

  function normalize(value) {

    return String(value || "")
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();

  }

  const eligibleEmployees = (
    Array.isArray(employees) ? employees : []
  ).filter(
    (employee) =>
      normalize(employee.department) ===
        normalize(department?.name || form.name) &&
      ["Active", "On Leave"].includes(employee.status)
  );

  function handleChange(event) {

    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "code"
          ? value.toUpperCase()
          : value,
    }));

    setError("");

  }

  async function handleSubmit(event) {

    event.preventDefault();

    if (loading) return;

    const name = form.name
      .trim()
      .replace(/\s+/g, " ");

    const code = form.code.trim().toUpperCase();

    if (name.length < 2 || name.length > 100) {

      setError(
        "Department name must contain 2 to 100 characters."
      );

      return;
    }

    if (!/^[A-Z0-9]{2,10}$/.test(code)) {

      setError(
        "Code must contain 2 to 10 letters or numbers."
      );

      return;
    }

    try {

      setLoading(true);

      setError("");

      const data = {
        name,
        code,
        description: form.description.trim(),
        location: form.location.trim(),
        status: form.status,
      };

      const preferences = {
        color: form.color,
        headId: eligibleEmployees.some(
          (employee) =>
            String(employee.id) === String(form.headId)
        )
          ? form.headId
          : "",
      };

      await onSave(
        {
          ...data,
          ...preferences,
        },
        preferences
      );

      onClose();

    } catch (error) {

      setError(
        getDepartmentError(error)
      );

    } finally {

      setLoading(false);

    }

  }

  const inputStyle = `
    w-full border border-slate-300
    rounded-xl px-4 py-3
    bg-white text-slate-800
    outline-none
    focus:ring-2 focus:ring-blue-500
  `;

  const labelStyle = `
    block text-sm font-semibold
    text-slate-700 mb-2
  `;

  return (

    <dialog
      ref={dialogRef}
      aria-labelledby="department-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) onClose();
      }}
      className="
        m-auto w-[95%] max-w-2xl
        max-h-[90dvh] overflow-y-auto
        bg-white rounded-2xl shadow-2xl
        backdrop:bg-black/50
        backdrop:backdrop-blur-sm
      "
    >

      {/* Header */}

      <div
        className="
          sticky top-0 bg-white
          border-b border-slate-200
          px-5 sm:px-7 py-5
          flex items-center justify-between
        "
      >

        <div className="flex items-center gap-3">

          <div className="p-3 bg-blue-50 rounded-xl">

            <Building2
              size={25}
              className="text-blue-600"
            />

          </div>

          <div>

            <h2
              id="department-title"
              className="text-xl font-bold text-slate-900"
            >

              {isEdit
                ? "Edit Department"
                : "Add Department"}

            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Department information
            </p>

          </div>

        </div>

        <button
          type="button"
          disabled={loading}
          onClick={onClose}
          aria-label="Close department form"
          className="p-2 hover:bg-slate-100 rounded-xl cursor-pointer"
        >

          <X size={23} />

        </button>

      </div>

      {/* Form */}

      <form onSubmit={handleSubmit}>

        <div className="p-5 sm:p-7 space-y-5">

          {error && (

            <div
              role="alert"
              className="
                flex items-center gap-3
                p-4 rounded-xl
                bg-red-50 text-red-700
              "
            >

              <CircleAlert size={20} />

              {error}

            </div>

          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

            <label>

              <span className={labelStyle}>
                Department Name *
              </span>

              <input
                name="name"
                required
                maxLength={100}
                value={form.name}
                onChange={handleChange}
                placeholder="Engineering"
                className={inputStyle}
              />

            </label>

            <label>

              <span className={labelStyle}>
                Department Code *
              </span>

              <input
                name="code"
                required
                maxLength={10}
                value={form.code}
                onChange={handleChange}
                placeholder="ENG"
                className={inputStyle}
              />

            </label>

            <label>

              <span className={labelStyle}>
                Location
              </span>

              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Pune, Maharashtra"
                className={inputStyle}
              />

            </label>

            <label>

              <span className={labelStyle}>
                Status
              </span>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className={inputStyle}
              >

                <option value="Active">
                  Active
                </option>

                <option value="Inactive">
                  Inactive
                </option>

              </select>

            </label>

          </div>

          {/* Department Head */}

          <label className="block">

            <span className={labelStyle}>
              Department Head
            </span>

            <select
              name="headId"
              value={form.headId}
              onChange={handleChange}
              className={inputStyle}
            >

              <option value="">
                Not Assigned
              </option>

              {eligibleEmployees.map((employee) => (

                <option
                  key={employee.id}
                  value={employee.id}
                >

                  {employee.name} ({employee.id})

                </option>

              ))}

            </select>

          </label>

          {/* Description */}

          <label className="block">

            <span className={labelStyle}>
              Description
            </span>

            <textarea
              name="description"
              rows={4}
              value={form.description}
              onChange={handleChange}
              placeholder="Enter department responsibilities..."
              className={`${inputStyle} resize-none`}
            />

          </label>

          {/* Colors */}

          <div>

            <p className={labelStyle}>
              Department Color
            </p>

            <div className="flex gap-4 flex-wrap pt-2">

              {colors.map(([name, style]) => (

                <button
                  key={name}
                  type="button"
                  aria-label={name}
                  aria-pressed={form.color === name}
                  onClick={() =>
                    setForm((previous) => ({
                      ...previous,
                      color: name,
                    }))
                  }
                  className={`
                    w-9 h-9 rounded-full
                    cursor-pointer transition
                    ${style}
                    ${
                      form.color === name
                        ? "ring-2 ring-offset-4 ring-blue-500"
                        : "hover:scale-110"
                    }
                  `}
                />

              ))}

            </div>

            <p className="text-xs text-slate-500 mt-4">
              Department head and color are saved with this department.
            </p>

          </div>

        </div>

        {/* Action Buttons */}

        <div
          className="
            flex justify-end gap-3
            border-t border-slate-200
            p-5
          "
        >

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="
              px-5 py-3 rounded-xl
              border border-slate-300
              text-slate-700 font-medium
              cursor-pointer
            "
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="
              flex items-center gap-2
              px-5 py-3 rounded-xl
              bg-blue-600 text-white
              font-medium cursor-pointer
              disabled:opacity-60
            "
          >

            {loading ? (
              <LoaderCircle
                size={19}
                className="animate-spin"
              />
            ) : (
              <Save size={19} />
            )}

            {loading
              ? "Saving..."
              : isEdit
              ? "Save Changes"
              : "Add Department"}

          </button>

        </div>

      </form>

    </dialog>

  );

}

export default DepartmentModal;