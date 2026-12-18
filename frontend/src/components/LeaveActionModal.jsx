import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  X,
  CheckCircle2,
  XCircle,
  CalendarDays,
  AlertCircle,
} from "lucide-react";

import { formatLeaveDate } from "../data/leaveData";

function LeaveActionModal({
  leave,
  action,
  onClose,
  onConfirm,
}) {

  const dialogRef = useRef(null);

  const [remarks, setRemarks] = useState("");

  const [error, setError] = useState("");

  const isApprove = action === "Approved";

  useEffect(() => {

    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {

      dialog.close();

    };

  }, []);

  // Submit Action

  function handleSubmit(e) {

    e.preventDefault();

    if (!isApprove && remarks.trim().length < 5) {

      setError(
        "Please enter a rejection reason of at least 5 characters."
      );

      return;

    }

    const result = onConfirm(
      leave.id,
      action,
      remarks.trim()
    );

    if (result) {

      setError(result);

      return;

    }

    onClose();

  }

  return (

    <dialog
      ref={dialogRef}
      onCancel={onClose}
      aria-labelledby="leave-action-title"
      className="m-auto w-[95%] max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >

      <div className="relative p-7">

        {/* Close Button */}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close confirmation"
          className="absolute right-5 top-5 p-2 rounded-xl hover:bg-slate-100 cursor-pointer"
        >

          <X size={22} />

        </button>

        {/* Action Icon */}

        <div className="flex justify-center">

          <div
            className={`
              w-20 h-20 rounded-full
              flex items-center justify-center

              ${
                isApprove
                  ? "bg-emerald-50"
                  : "bg-red-50"
              }
            `}
          >

            {isApprove ? (

              <CheckCircle2
                size={42}
                className="text-emerald-600"
              />

            ) : (

              <XCircle
                size={42}
                className="text-red-600"
              />

            )}

          </div>

        </div>

        {/* Heading */}

        <h2
          id="leave-action-title"
          className="text-2xl font-bold text-center text-slate-900 mt-5"
        >

          {isApprove
            ? "Approve Leave Request?"
            : "Reject Leave Request?"}

        </h2>

        <p className="text-center text-slate-500 mt-2">

          Review the employee's leave details before confirming.

        </p>

        {/* Employee Information */}

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 mt-6">

          <div className="flex items-center gap-4">

            <div
              className={`
                w-12 h-12 rounded-full
                flex items-center justify-center
                font-bold shrink-0
                ${leave.color}
              `}
            >

              {leave.avatar}

            </div>

            <div>

              <h3 className="font-bold text-slate-900">

                {leave.employeeName}

              </h3>

              <p className="text-sm text-slate-500 mt-1">

                {leave.employeeId} · {leave.department}

              </p>

            </div>

          </div>

          <div className="border-t border-slate-200 mt-4 pt-4 space-y-3">

            <div className="flex justify-between gap-3">

              <span className="text-sm text-slate-500">
                Leave Type
              </span>

              <span className="text-sm font-semibold text-slate-800">
                {leave.leaveType}
              </span>

            </div>

            <div className="flex justify-between gap-3">

              <span className="text-sm text-slate-500">
                Start Date
              </span>

              <span className="text-sm font-semibold text-slate-800">
                {formatLeaveDate(leave.startDate)}
              </span>

            </div>

            <div className="flex justify-between gap-3">

              <span className="text-sm text-slate-500">
                End Date
              </span>

              <span className="text-sm font-semibold text-slate-800">
                {formatLeaveDate(leave.endDate)}
              </span>

            </div>

            <div className="flex justify-between gap-3">

              <span className="text-sm text-slate-500">
                Duration
              </span>

              <span className="flex items-center gap-2 text-sm font-semibold text-blue-600">

                <CalendarDays size={17} />

                {leave.days} Days

              </span>

            </div>

          </div>

        </div>

        {/* Employee Reason */}

        <div className="mt-5">

          <h3 className="text-sm font-semibold text-slate-700 mb-2">

            Employee Reason

          </h3>

          <div className="bg-blue-50 text-blue-800 text-sm rounded-xl p-4 break-words">

            {leave.reason}

          </div>

        </div>

        {/* HR Remarks */}

        <form onSubmit={handleSubmit}>

          <div className="mt-5">

            <label
              htmlFor="remarks"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >

              {isApprove
                ? "HR Remarks (Optional)"
                : "Rejection Reason *"}

            </label>

            <textarea
              id="remarks"
              rows={4}
              maxLength={300}
              value={remarks}
              onChange={(e) => {
                setRemarks(e.target.value);
                setError("");
              }}
              placeholder={
                isApprove
                  ? "Enter approval remarks..."
                  : "Enter rejection reason..."
              }
              className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />

            <p className="text-xs text-slate-400 text-right mt-1">

              {remarks.length}/300

            </p>

          </div>

          {/* Error */}

          {error && (

            <div
              role="alert"
              className="flex items-center gap-2 bg-red-50 text-red-700 p-3 rounded-xl text-sm mt-3"
            >

              <AlertCircle size={18} className="shrink-0" />

              {error}

            </div>

          )}

          {/* Buttons */}

          <div className="grid grid-cols-2 gap-3 mt-6">

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-100 cursor-pointer"
            >

              Cancel

            </button>

            <button
              type="submit"
              className={`
                flex items-center justify-center gap-2
                px-5 py-3 rounded-xl
                font-medium text-white
                transition cursor-pointer

                ${
                  isApprove
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-red-600 hover:bg-red-700"
                }
              `}
            >

              {isApprove ? (

                <CheckCircle2 size={19} />

              ) : (

                <XCircle size={19} />

              )}

              {isApprove ? "Approve" : "Reject"}

            </button>

          </div>

        </form>

      </div>

    </dialog>

  );

}

export default LeaveActionModal;