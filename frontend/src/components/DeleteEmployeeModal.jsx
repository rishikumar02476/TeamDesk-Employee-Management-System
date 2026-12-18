import { useEffect, useRef } from "react";

import {
  Trash2,
  X,
  TriangleAlert,
  LoaderCircle,
} from "lucide-react";

function DeleteEmployeeModal({
  employee,
  onClose,
  onDelete,
  busy = false,
  error = "",
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onClose();
      }}
      aria-labelledby="delete-title"
      className="m-auto w-[95%] max-w-md bg-white rounded-2xl shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >

      <div className="p-7 relative">

        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          aria-label="Close delete confirmation"
          className="absolute right-5 top-5 p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
        >
          <X size={22} />
        </button>

        <div className="flex justify-center">

          <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center">

            <TriangleAlert
              size={40}
              className="text-red-600"
            />

          </div>

        </div>

        <h2
          id="delete-title"
          className="text-2xl font-bold text-center text-slate-900 mt-5"
        >
          Delete Employee?
        </h2>

        <p className="text-center text-slate-500 mt-3 leading-6">
          This employee will be removed from the
          directory. An administrator can restore
          the record later.
        </p>

        <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 mt-6">

          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center font-bold shrink-0 ${employee.color}`}
          >
            {employee.avatar}
          </div>

          <div className="min-w-0">

            <h3 className="font-semibold text-slate-900 break-words">
              {employee.name}
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              {employee.id}
            </p>

            <p className="text-sm text-slate-500">
              {employee.designation}
            </p>

          </div>

        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mt-7">

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="py-3 px-4 border border-slate-300 rounded-xl font-medium text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onDelete(employee.id)}
            className="flex items-center justify-center gap-2 py-3 px-4 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition cursor-pointer shadow-md disabled:opacity-60"
          >
            {busy ? (
              <LoaderCircle
                size={19}
                className="animate-spin"
              />
            ) : (
              <Trash2 size={19} />
            )}

            {busy ? "Deleting..." : "Delete"}
          </button>

        </div>

      </div>

    </dialog>
  );
}

export default DeleteEmployeeModal;