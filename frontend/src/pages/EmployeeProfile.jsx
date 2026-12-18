import { useEffect, useState } from "react";

import {
  useParams,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Briefcase,
  CalendarDays,
  IndianRupee,
  User,
  BadgeCheck,
  Wallet,
  IdCard,
  UserX,
  LoaderCircle,
  RefreshCw,
  Laptop,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
  loadProfile,
  errorMessage,
} from "../services/employeeService";

function EmployeeProfile() {
  const { id } = useParams();

  const navigate = useNavigate();

  const { user } = useAuth();

  const isAdmin =
    user?.role?.toLowerCase() === "admin";

  const [employee, setEmployee] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const signal = controller.signal;

    async function fetchEmployee() {
      try {
        setLoading(true);

        setError("");

        setEmployee(null);

        const data = await loadProfile(
          id,
          isAdmin,
          signal
        );

        if (!signal.aborted) {
          setEmployee(data);
        }

      } catch (error) {
        if (!signal.aborted) {
          setError(errorMessage(error));
        }

      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchEmployee();

    return () => {
      controller.abort();
    };
  }, [id, isAdmin, refresh]);

  // Loading

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">

        <LoaderCircle
          size={45}
          className="animate-spin text-blue-600"
        />

        <p className="text-slate-600 font-medium">
          Loading employee profile...
        </p>

      </div>
    );
  }

  // Error

  if (error || !employee) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center">

        <div className="bg-red-50 p-6 rounded-full">

          <UserX
            size={55}
            className="text-red-500"
          />

        </div>

        <h1 className="text-3xl font-bold text-slate-900 mt-6">
          Employee Unavailable
        </h1>

        <p className="text-slate-500 mt-3">
          {error || "Employee record unavailable."}
        </p>

        <div className="flex flex-wrap gap-3 mt-6">

          <button
            onClick={() => navigate("/employees")}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700"
          >
            <ArrowLeft size={20} />

            Back to Employees
          </button>

          <button
            onClick={() =>
              setRefresh((previous) => previous + 1)
            }
            className="flex items-center gap-2 bg-white border border-slate-300 px-6 py-3 rounded-xl"
          >
            <RefreshCw size={19} />

            Retry
          </button>

        </div>

      </div>
    );
  }

  const statusStyles = {
    Active: "bg-emerald-50 text-emerald-700",
    Inactive: "bg-red-50 text-red-700",
    "On Leave": "bg-orange-50 text-orange-700",
    Resigned: "bg-slate-100 text-slate-700",
    Terminated: "bg-rose-100 text-rose-700",
  };

  function formatSalary(salary) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(salary);
  }

  const joiningDate = employee.joiningDate
    ? new Date(
        employee.joiningDate
      ).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : "—";

  const personalInfo = [
    {
      label: "Full Name",
      value: employee.name,
      icon: User,
    },
    {
      label: "Email Address",
      value: employee.email,
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: employee.phone,
      icon: Phone,
    },
    {
      label: "Employee ID",
      value: employee.id,
      icon: IdCard,
    },
  ];

  const employmentInfo = [
    {
      label: "Department",
      value: employee.department,
      icon: Building2,
    },
    {
      label: "Designation",
      value: employee.designation,
      icon: Briefcase,
    },
    {
      label: "Joining Date",
      value: joiningDate,
      icon: CalendarDays,
    },
    {
      label: "Employee Status",
      value: employee.status,
      icon: BadgeCheck,
    },
    {
      label: "Employment Type",
      value: employee.employmentType,
      icon: Briefcase,
    },
    {
      label: "Work Mode",
      value: employee.workMode,
      icon: Laptop,
    },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8">

      {/* Back Button */}

      <button
        onClick={() => navigate("/employees")}
        className="flex items-center gap-2 text-slate-600 font-medium hover:text-blue-600 mb-6 cursor-pointer"
      >
        <ArrowLeft size={20} />

        Back to Employees
      </button>

      {/* Profile Header */}

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mb-7">

        <div className="relative h-36 bg-gradient-to-r from-slate-900 via-blue-800 to-blue-600 overflow-hidden">

          <div className="absolute -top-20 -right-10 w-72 h-72 rounded-full border-[35px] border-white/10" />

          <div className="absolute -bottom-32 right-48 w-64 h-64 rounded-full border-[30px] border-white/10" />

        </div>

        <div className="px-6 lg:px-8 pb-8">

          <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-5 -mt-14">

            <div className="flex flex-col sm:flex-row sm:items-end gap-5">

              <div
                className={`w-32 h-32 rounded-full border-[6px] border-white shadow-lg flex items-center justify-center text-4xl font-bold shrink-0 ${employee.color}`}
              >
                {employee.avatar}
              </div>

              <div className="pb-1">

                <h1 className="text-3xl font-bold text-slate-900">
                  {employee.name}
                </h1>

                <p className="text-lg text-slate-500 mt-1">
                  {employee.designation}
                </p>

                <p className="text-sm font-semibold text-blue-600 mt-2">
                  {employee.id}
                </p>

              </div>

            </div>

            <div>

              <span
                className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold ${
                  statusStyles[employee.status] ||
                  "bg-slate-100 text-slate-700"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-current" />

                {employee.status}
              </span>

            </div>

          </div>

        </div>

      </div>

      {/* Information Cards */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Personal Information */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

          <div className="flex items-center gap-3 mb-6">

            <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
              <User size={24} />
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Personal Information
            </h2>

          </div>

          <div className="space-y-5">

            {personalInfo.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center gap-4 border-b border-slate-100 pb-5 last:border-0"
                >

                  <div className="p-3 bg-slate-50 rounded-xl text-slate-500">

                    <Icon size={21} />

                  </div>

                  <div className="min-w-0">

                    <p className="text-sm text-slate-500">
                      {item.label}
                    </p>

                    <p className="font-semibold text-slate-900 mt-1 break-all">
                      {item.value || "—"}
                    </p>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

        {/* Employment Information */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

          <div className="flex items-center gap-3 mb-6">

            <div className="p-3 bg-purple-50 rounded-xl text-purple-600">

              <Briefcase size={24} />

            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Employment Information
            </h2>

          </div>

          <div className="space-y-5">

            {employmentInfo.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center gap-4 border-b border-slate-100 pb-5 last:border-0"
                >

                  <div className="p-3 bg-slate-50 rounded-xl text-slate-500">

                    <Icon size={21} />

                  </div>

                  <div>

                    <p className="text-sm text-slate-500">
                      {item.label}
                    </p>

                    <p className="font-semibold text-slate-900 mt-1">
                      {item.value || "—"}
                    </p>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

      </div>

      {/* Salary Information */}

      {isAdmin && employee.salary != null && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mt-7">

          <div className="flex items-center gap-3 mb-6">

            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">

              <Wallet size={24} />

            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Salary Information
            </h2>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div className="bg-blue-50 rounded-2xl p-6">

              <div className="flex items-center justify-between">

                <p className="font-medium text-blue-700">
                  Monthly Salary
                </p>

                <IndianRupee
                  size={25}
                  className="text-blue-500"
                />

              </div>

              <h2 className="text-3xl font-bold text-blue-900 mt-4">
                {formatSalary(employee.salary)}
              </h2>

              <p className="text-sm text-blue-600 mt-2">
                Monthly gross salary
              </p>

            </div>

            <div className="bg-emerald-50 rounded-2xl p-6">

              <div className="flex items-center justify-between">

                <p className="font-medium text-emerald-700">
                  Annual Salary
                </p>

                <IndianRupee
                  size={25}
                  className="text-emerald-500"
                />

              </div>

              <h2 className="text-3xl font-bold text-emerald-900 mt-4">
                {formatSalary(employee.salary * 12)}
              </h2>

              <p className="text-sm text-emerald-600 mt-2">
                Based on 12 months
              </p>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default EmployeeProfile;