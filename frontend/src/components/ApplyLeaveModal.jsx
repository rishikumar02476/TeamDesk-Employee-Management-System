import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  X,
  CalendarDays,
  Send,
  AlertCircle,
  Clock,
} from "lucide-react";

import {
  leavePolicy,
  calculateLeaveDays,
  getLeaveBalance,
} from "../data/leaveData";

import { getLocalDate } from "../data/attendanceData";

function ApplyLeaveModal({
  employees,
  leaves,
  selectedEmployeeId,
  onClose,
  onApply,
}) {

  const dialogRef = useRef(null);

  const [error, setError] = useState("");

  const [formData, setFormData] = useState({

    employeeId: selectedEmployeeId || "",

    leaveType: "",

    startDate: "",

    endDate: "",

    reason: "",

  });

  const today = getLocalDate();

  const currentYear = new Date().getFullYear();

  // Open Modal

  useEffect(() => {

    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {

      dialog.close();

    };

  }, []);

  // Eligible Employees

  const eligibleEmployees = employees.filter(

    (employee) => employee.status !== "Inactive"

  );

  // Selected Employee

  const selectedEmployee = eligibleEmployees.find(

    (employee) => employee.id === formData.employeeId

  );

  // Automatic Leave Days Calculation

  const totalDays = calculateLeaveDays(

    formData.startDate,

    formData.endDate

  );

  // Available Balance

  const balance =

    formData.employeeId && formData.leaveType

      ? getLeaveBalance(
          leaves,
          formData.employeeId,
          formData.leaveType,
          currentYear
        )

      : null;

  // Handle Form Changes

  function handleChange(e) {

    const { name, value } = e.target;

    setFormData((previous) => ({

      ...previous,

      [name]: value,

    }));

    setError("");

  }

  // Submit Leave Request

  function handleSubmit(e) {

    e.preventDefault();

    if (!selectedEmployee) {

      setError("Please select an employee.");

      return;

    }

    if (!formData.leaveType) {

      setError("Please select a leave type.");

      return;

    }

    if (!formData.startDate || !formData.endDate) {

      setError("Start date and end date are required.");

      return;

    }

    if (formData.startDate < today) {

      setError("Leave cannot start in the past.");

      return;

    }

    if (formData.startDate < selectedEmployee.joiningDate) {

      setError("Leave cannot start before the joining date.");

      return;

    }

    if (formData.endDate < formData.startDate) {

      setError("End date cannot be before start date.");

      return;

    }

    if (

      formData.startDate.slice(0, 4) !== String(currentYear) ||

      formData.endDate.slice(0, 4) !== String(currentYear)

    ) {

      setError("Please select dates within the current leave year.");

      return;

    }

    if (totalDays <= 0) {

      setError("Please select valid leave dates.");

      return;

    }

    if (totalDays > balance.available) {

      setError(
        `Insufficient leave balance. Only ${balance.available} days available.`
      );

      return;

    }

    // Check Overlapping Leave Requests

    const overlappingLeave = leaves.some(

      (leave) =>

        leave.employeeId === formData.employeeId &&

        leave.status !== "Rejected" &&

        formData.startDate <= leave.endDate &&

        formData.endDate >= leave.startDate

    );

    if (overlappingLeave) {

      setError(
        "A leave request already exists for these dates."
      );

      return;

    }

    if (formData.reason.trim().length < 5) {

      setError(
        "Please enter a reason of at least 5 characters."
      );

      return;

    }

    // Generate Leave ID

    const highestId = leaves.reduce(

      (max, leave) =>

        Math.max(
          max,
          Number(leave.id.replace("LV", ""))
        ),

      0

    );

    const leaveId =

      "LV" + String(highestId + 1).padStart(3, "0");

    // Create Leave Object

    const newLeave = {

      id: leaveId,

      employeeId: selectedEmployee.id,

      employeeName: selectedEmployee.name,

      department: selectedEmployee.department,

      avatar: selectedEmployee.avatar,

      color: selectedEmployee.color,

      leaveType: formData.leaveType,

      startDate: formData.startDate,

      endDate: formData.endDate,

      days: totalDays,

      reason: formData.reason.trim(),

      status: "Pending",

      appliedDate: getLocalDate(),

    };

    onApply(newLeave);

    onClose();

  }

  const inputStyle =
    "w-full px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 transition";

  const labelStyle =
    "block text-sm font-semibold text-slate-700 mb-2";

  return (

    <dialog
      ref={dialogRef}
      onCancel={onClose}
      aria-labelledby="leave-modal-title"
      className="m-auto w-[95%] max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >

      {/* Modal Header */}

      <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white z-10">

        <div className="flex items-center gap-4">

          <div className="bg-blue-50 p-3 rounded-xl">

            <CalendarDays
              size={26}
              className="text-blue-600"
            />

          </div>

          <div>

            <h2
              id="leave-modal-title"
              className="text-2xl font-bold text-slate-900"
            >

              Apply for Leave

            </h2>

            <p className="text-sm text-slate-500 mt-1">

              Submit a new leave request.

            </p>

          </div>

        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close leave form"
          className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer"
        >

          <X size={24} />

        </button>

      </div>

      {/* Leave Form */}

      <form
        onSubmit={handleSubmit}
        className="p-6 space-y-5"
        noValidate
      >

        {/* Error Message */}

        {error && (

          <div
            role="alert"
            className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700"
          >

            <AlertCircle size={21} className="shrink-0" />

            {error}

          </div>

        )}

        {/* Employee Selection */}

        <div>

          <label htmlFor="employeeId" className={labelStyle}>

            Select Employee *

          </label>

          <select
            id="employeeId"
            name="employeeId"
            value={formData.employeeId}
            onChange={handleChange}
            className={inputStyle}
            required
          >

            <option value="">

              Select Employee

            </option>

            {eligibleEmployees.map((employee) => (

              <option
                key={employee.id}
                value={employee.id}
              >

                {employee.name} - {employee.id}

              </option>

            ))}

          </select>

        </div>

        {/* Leave Type */}

        <div>

          <label htmlFor="leaveType" className={labelStyle}>

            Leave Type *

          </label>

          <select
            id="leaveType"
            name="leaveType"
            value={formData.leaveType}
            onChange={handleChange}
            className={inputStyle}
            required
          >

            <option value="">

              Select Leave Type

            </option>

            {Object.keys(leavePolicy).map((type) => (

              <option key={type} value={type}>

                {type}

              </option>

            ))}

          </select>

        </div>

        {/* Available Balance */}

        {balance && (

          <div className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-100 rounded-xl">

            <span className="text-emerald-700 font-medium">

              Available Leave Balance

            </span>

            <span className="font-bold text-emerald-700 text-lg">

              {balance.available} Days

            </span>

          </div>

        )}

        {/* Date Selection */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>

            <label htmlFor="startDate" className={labelStyle}>

              Start Date *

            </label>

            <input
              id="startDate"
              type="date"
              name="startDate"
              min={today}
              max={`${currentYear}-12-31`}
              value={formData.startDate}
              onChange={handleChange}
              className={inputStyle}
              required
            />

          </div>

          <div>

            <label htmlFor="endDate" className={labelStyle}>

              End Date *

            </label>

            <input
              id="endDate"
              type="date"
              name="endDate"
              min={formData.startDate || today}
              max={`${currentYear}-12-31`}
              value={formData.endDate}
              onChange={handleChange}
              className={inputStyle}
              required
            />

          </div>

        </div>

        {/* Automatic Leave Calculation */}

        <div className="flex items-center justify-between bg-blue-50 border border-blue-100 p-4 rounded-xl">

          <div className="flex items-center gap-3">

            <Clock size={22} className="text-blue-600" />

            <span className="font-medium text-blue-800">

              Total Leave Duration

            </span>

          </div>

          <span className="text-xl font-bold text-blue-700">

            {totalDays} {totalDays === 1 ? "Day" : "Days"}

          </span>

        </div>

        {/* Leave Reason */}

        <div>

          <label htmlFor="reason" className={labelStyle}>

            Reason for Leave *

          </label>

          <textarea
            id="reason"
            name="reason"
            rows={4}
            maxLength={300}
            value={formData.reason}
            onChange={handleChange}
            placeholder="Explain your reason for leave..."
            className={`${inputStyle} resize-none`}
            required
          />

          <p className="text-xs text-slate-400 text-right mt-1">

            {formData.reason.length}/300

          </p>

        </div>

        {/* Footer */}

        <div className="flex flex-wrap justify-end gap-3 pt-5 border-t border-slate-200">

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 border border-slate-300 rounded-xl text-slate-700 font-medium hover:bg-slate-100 cursor-pointer"
          >

            Cancel

          </button>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 shadow-md transition cursor-pointer"
          >

            <Send size={19} />

            Submit Request

          </button>

        </div>

      </form>

    </dialog>

  );

}

export default ApplyLeaveModal;