import { Link } from "react-router-dom";
import { ArrowUpRight, Users } from "lucide-react";

function RecentEmployees() {

  const employees = [
    {
      id: "EMP001",
      name: "Rishi Kumar",
      designation: "Full Stack Developer",
      department: "Engineering",
      status: "Active",
      avatar: "RK",
      color: "bg-blue-100 text-blue-700",
    },
    {
      id: "EMP002",
      name: "Priya Sharma",
      designation: "HR Manager",
      department: "Human Resources",
      status: "Active",
      avatar: "PS",
      color: "bg-purple-100 text-purple-700",
    },
    {
      id: "EMP003",
      name: "Aman Singh",
      designation: "Accountant",
      department: "Finance",
      status: "On Leave",
      avatar: "AS",
      color: "bg-orange-100 text-orange-700",
    },
    {
      id: "EMP004",
      name: "Rahul Verma",
      designation: "Marketing Executive",
      department: "Marketing",
      status: "Active",
      avatar: "RV",
      color: "bg-emerald-100 text-emerald-700",
    },
    {
      id: "EMP005",
      name: "Neha Gupta",
      designation: "Sales Executive",
      department: "Sales",
      status: "Inactive",
      avatar: "NG",
      color: "bg-pink-100 text-pink-700",
    },
  ];

  const statusStyles = {
    Active: "bg-emerald-50 text-emerald-700",
    Inactive: "bg-red-50 text-red-700",
    "On Leave": "bg-orange-50 text-orange-700",
  };

  return (

    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-full">

      {/* Header */}

      <div className="flex items-center justify-between p-6 gap-3">

        <div className="flex items-center gap-3">

          <div className="bg-blue-50 p-3 rounded-xl">

            <Users
              size={23}
              className="text-blue-600"
            />

          </div>

          <div>

            <h2 className="text-xl font-bold text-slate-900">
              Recent Employees
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Recently added team members
            </p>

          </div>

        </div>

        <Link
          to="/employees"
          className="flex items-center gap-1 text-blue-600 font-semibold text-sm hover:text-blue-800 whitespace-nowrap"
        >
          View All
          <ArrowUpRight size={18} />
        </Link>

      </div>

      {/* Employee Table */}

      <div className="overflow-x-auto">

        <table className="w-full text-left whitespace-nowrap">

          <thead className="bg-slate-50 border-y border-slate-200">

            <tr className="text-sm text-slate-500">

              <th className="px-6 py-4 font-semibold">
                Employee
              </th>

              <th className="px-4 py-4 font-semibold">
                Employee ID
              </th>

              <th className="px-4 py-4 font-semibold">
                Department
              </th>

              <th className="px-4 py-4 font-semibold">
                Status
              </th>

            </tr>

          </thead>

          <tbody className="divide-y divide-slate-100">

            {employees.map((employee) => (

              <tr
                key={employee.id}
                className="hover:bg-slate-50 transition-colors"
              >

                {/* Employee Details */}

                <td className="px-6 py-4">

                  <div className="flex items-center gap-3">

                    <div
                      className={`
                        w-11 h-11 rounded-full
                        flex items-center justify-center
                        font-bold text-sm shrink-0
                        ${employee.color}
                      `}
                    >

                      {employee.avatar}

                    </div>

                    <div>

                      <h3 className="font-semibold text-slate-900 text-[15px]">
                        {employee.name}
                      </h3>

                      <p className="text-sm text-slate-500 mt-1">
                        {employee.designation}
                      </p>

                    </div>

                  </div>

                </td>

                {/* Employee ID */}

                <td className="px-4 py-4 text-sm text-slate-600 font-medium">

                  {employee.id}

                </td>

                {/* Department */}

                <td className="px-4 py-4 text-sm text-slate-600">

                  {employee.department}

                </td>

                {/* Status */}

                <td className="px-4 py-4">

                  <span
                    className={`
                      inline-flex items-center gap-2
                      px-3 py-1.5 rounded-full
                      text-xs font-semibold
                      ${statusStyles[employee.status]}
                    `}
                  >

                    <span className="w-2 h-2 rounded-full bg-current"></span>

                    {employee.status}

                  </span>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>

  );
}

export default RecentEmployees;