import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  X,
  Wallet,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  IndianRupee,
  Download,
  Eye,
  FileText,
  ArrowLeft,
  Building2,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  formatCurrency,
  formatMonth,
  formatPaymentDate,
} from "../utils/payrollCalculation";

import {
  downloadPayslip,
  previewPayslip,
} from "../utils/generatePayslip";

import numberToWords from "../utils/numberToWords";

function SalaryModal({
  employee,
  month,
  onClose,
  onProcess,
}) {

  const dialogRef = useRef(null);

  const [previewUrl, setPreviewUrl] = useState("");

  const salary = employee.salaryDetails;

  const isPaid = employee.paymentStatus === "Paid";

  // Open Salary Modal

  useEffect(() => {

    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {

      dialog.close();

    };

  }, []);

  // PDF URL Cleanup

  useEffect(() => {

    return () => {

      if (previewUrl) {

        URL.revokeObjectURL(previewUrl);

      }

    };

  }, [previewUrl]);

  // Download Salary Slip

  function handleDownload() {

    if (!isPaid) {

      toast.error("Please process salary first.");

      return;

    }

    try {

      downloadPayslip(employee, month);

      toast.success("Payslip download started!");

    } catch (error) {

      console.error(error);

      toast.error("Unable to generate salary slip.");

    }

  }

  // Preview Salary Slip

  function handlePreview() {

    if (!isPaid) {

      toast.error("Salary has not been processed.");

      return;

    }

    try {

      const url = previewPayslip(employee, month);

      setPreviewUrl(url);

    } catch (error) {

      console.error(error);

      toast.error("Unable to preview salary slip.");

    }

  }

  // Earnings

  const earnings = [

    {
      title: "Basic Salary",
      amount: salary.basicSalary,
    },

    {
      title: "House Rent Allowance",
      amount: salary.hra,
    },

    {
      title: "Other Allowances",
      amount: salary.otherAllowances,
    },

  ];

  // Deductions

  const deductions = [

    {
      title: "Provident Fund",
      amount: salary.pf,
    },

    {
      title: "Other Deductions",
      amount: salary.otherDeductions,
    },

  ];

  return (

    <dialog
      ref={dialogRef}
      onCancel={onClose}
      aria-labelledby="salary-title"
      className={`
        m-auto w-[95%] max-h-[92vh]
        overflow-y-auto bg-white
        rounded-2xl shadow-2xl
        backdrop:bg-black/50
        backdrop:backdrop-blur-sm

        ${
          previewUrl
            ? "max-w-5xl"
            : "max-w-3xl"
        }
      `}
    >

      {/* Header */}

      <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white z-10">

        <div className="flex items-center gap-3">

          <div className="bg-blue-50 p-3 rounded-xl">

            {previewUrl ? (

              <FileText
                size={26}
                className="text-blue-600"
              />

            ) : (

              <Wallet
                size={26}
                className="text-blue-600"
              />

            )}

          </div>

          <div>

            <h2
              id="salary-title"
              className="text-2xl font-bold text-slate-900"
            >

              {previewUrl
                ? "Payslip Preview"
                : "Salary Breakdown"}

            </h2>

            <p className="text-sm text-slate-500 mt-1">

              {formatMonth(month)}

            </p>

          </div>

        </div>

        <button
          onClick={onClose}
          aria-label="Close salary details"
          className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer"
        >

          <X size={24} />

        </button>

      </div>

      {/* PDF Preview Section */}

      {previewUrl ? (

        <div className="p-5">

          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

            <button
              onClick={() => setPreviewUrl("")}
              className="flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-100 cursor-pointer"
            >

              <ArrowLeft size={19} />

              Back to Salary

            </button>

            <button
              onClick={handleDownload}
              className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700 transition cursor-pointer font-medium"
            >

              <Download size={20} />

              Download PDF

            </button>

          </div>

          {/* PDF Viewer */}

          <div className="bg-slate-100 rounded-xl overflow-hidden border border-slate-200">

            <iframe
              src={previewUrl}
              title="Sample salary slip preview"
              className="w-full h-[65vh] border-none"
            />

          </div>

          <p className="text-sm text-center text-slate-500 mt-4">

            Sample document for training purposes.

          </p>

        </div>

      ) : (

        <div className="p-6">

          {/* Company Banner */}

          <div className="relative overflow-hidden bg-gradient-to-r from-slate-950 via-blue-900 to-blue-600 rounded-2xl p-5 mb-6">

            <div className="absolute -right-14 -top-24 w-60 h-60 rounded-full border-[35px] border-white/10"></div>

            <div className="relative flex items-center gap-4">

              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">

                <Building2
                  size={30}
                  className="text-white"
                />

              </div>

              <div>

                <h2 className="text-lg md:text-xl font-bold text-white">

                  VividNex Innovations Private Limited

                </h2>

                <p className="text-sm text-blue-100 mt-1">

                  Pune, Maharashtra, India

                </p>

                <p className="text-xs text-blue-200 mt-1">

                  TeamDesk | Training Project

                </p>

              </div>

            </div>

          </div>

          {/* Employee Details */}

          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 rounded-2xl p-5">

            <div className="flex items-center gap-4">

              <div
                className={`
                  w-16 h-16 rounded-full
                  flex items-center justify-center
                  text-xl font-bold shrink-0
                  ${employee.color}
                `}
              >

                {employee.avatar}

              </div>

              <div>

                <h3 className="text-xl font-bold text-slate-900">

                  {employee.name}

                </h3>

                <p className="text-sm text-slate-500 mt-1">

                  {employee.designation}

                </p>

                <p className="text-sm text-blue-600 font-medium mt-1">

                  {employee.id}

                </p>

              </div>

            </div>

            <span
              className={`
                px-4 py-2 rounded-full
                text-sm font-semibold

                ${
                  isPaid
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-orange-100 text-orange-700"
                }
              `}
            >

              {employee.paymentStatus}

            </span>

          </div>

          {/* Earnings and Deductions */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">

            {/* Earnings */}

            <div className="rounded-2xl border border-emerald-100 p-5">

              <div className="flex items-center gap-2 mb-5">

                <TrendingUp
                  size={22}
                  className="text-emerald-600"
                />

                <h3 className="text-lg font-bold text-emerald-700">

                  Earnings

                </h3>

              </div>

              <div className="space-y-4">

                {earnings.map((item) => (

                  <div
                    key={item.title}
                    className="flex justify-between gap-3"
                  >

                    <span className="text-sm text-slate-600">

                      {item.title}

                    </span>

                    <span className="text-sm font-semibold text-slate-900">

                      {formatCurrency(item.amount)}

                    </span>

                  </div>

                ))}

              </div>

              <div className="flex justify-between gap-3 border-t border-slate-200 pt-4 mt-5">

                <span className="font-semibold text-slate-800">

                  Gross Salary

                </span>

                <span className="font-bold text-emerald-600">

                  {formatCurrency(salary.grossSalary)}

                </span>

              </div>

            </div>

            {/* Deductions */}

            <div className="rounded-2xl border border-red-100 p-5">

              <div className="flex items-center gap-2 mb-5">

                <TrendingDown
                  size={22}
                  className="text-red-600"
                />

                <h3 className="text-lg font-bold text-red-600">

                  Deductions

                </h3>

              </div>

              <div className="space-y-4">

                {deductions.map((item) => (

                  <div
                    key={item.title}
                    className="flex justify-between gap-3"
                  >

                    <span className="text-sm text-slate-600">

                      {item.title}

                    </span>

                    <span className="text-sm font-semibold text-slate-900">

                      {formatCurrency(item.amount)}

                    </span>

                  </div>

                ))}

              </div>

              <div className="flex justify-between gap-3 border-t border-slate-200 pt-4 mt-5">

                <span className="font-semibold text-slate-800">

                  Total Deductions

                </span>

                <span className="font-bold text-red-600">

                  {formatCurrency(salary.totalDeductions)}

                </span>

              </div>

            </div>

          </div>

          {/* Net Salary */}

          <div className="bg-gradient-to-r from-blue-700 to-indigo-600 rounded-2xl p-6 mt-6">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-blue-100 font-medium">

                  Net Salary

                </p>

                <h2 className="text-4xl font-bold text-white mt-2">

                  {formatCurrency(salary.netSalary)}

                </h2>

                <p className="text-sm text-blue-100 mt-3">

                  {numberToWords(salary.netSalary)}

                </p>

              </div>

              <div className="bg-white/20 rounded-2xl p-4">

                <IndianRupee
                  size={35}
                  className="text-white"
                />

              </div>

            </div>

          </div>

          {/* Payment Details */}

          {isPaid && (

            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl mt-5">

              <div className="flex items-center gap-3">

                <CheckCircle2
                  size={23}
                  className="text-emerald-600"
                />

                <div>

                  <p className="font-semibold text-emerald-700">

                    Salary Processed (Demo)

                  </p>

                  <p className="text-sm text-emerald-600 mt-1">

                    {formatPaymentDate(employee.paymentDate)}

                  </p>

                </div>

              </div>

            </div>

          )}

          {/* Payslip Section */}

          {isPaid && (

            <div className="mt-6 p-5 rounded-2xl border border-slate-200">

              <div className="flex items-center gap-3 mb-5">

                <div className="bg-red-50 p-3 rounded-xl">

                  <FileText
                    size={25}
                    className="text-red-600"
                  />

                </div>

                <div>

                  <h3 className="font-semibold text-lg text-slate-900">

                    Salary Slip

                  </h3>

                  <p className="text-sm text-slate-500">

                    Preview or download sample payslip

                  </p>

                </div>

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <button
                  onClick={handlePreview}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100 transition cursor-pointer"
                >

                  <Eye size={20} />

                  Preview PDF

                </button>

                <button
                  onClick={handleDownload}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition cursor-pointer shadow-md"
                >

                  <Download size={20} />

                  Download PDF

                </button>

              </div>

            </div>

          )}

          <p className="text-xs text-slate-500 mt-5">

            Training simulation only. No actual payment is made.

          </p>

          {/* Footer Buttons */}

          <div className="flex flex-wrap justify-end gap-3 mt-6 pt-5 border-t border-slate-200">

            <button
              onClick={onClose}
              className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-100 cursor-pointer"
            >

              Close

            </button>

            {!isPaid && (

              <button
                onClick={() => onProcess(employee)}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-medium cursor-pointer shadow-md"
              >

                <Wallet size={20} />

                Process Salary

              </button>

            )}

          </div>

        </div>

      )}

    </dialog>

  );

}

export default SalaryModal;