import {
  PieChart,
  Pie,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Building2 } from "lucide-react";

function DepartmentChart() {

  const departmentData = [
    {
      name: "Engineering",
      value: 520,
      fill: "#2563eb",
    },
    {
      name: "Human Resources",
      value: 128,
      fill: "#8b5cf6",
    },
    {
      name: "Marketing",
      value: 220,
      fill: "#10b981",
    },
    {
      name: "Finance",
      value: 160,
      fill: "#f59e0b",
    },
    {
      name: "Sales",
      value: 220,
      fill: "#f43f5e",
    },
  ];

  const totalEmployees = departmentData.reduce(
    (total, item) => total + item.value,
    0
  );

  return (

    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 min-w-0">

      {/* Header */}

      <div className="flex items-center gap-3">

        <div className="bg-purple-50 p-3 rounded-xl">

          <Building2
            size={24}
            className="text-purple-600"
          />

        </div>

        <div>

          <h2 className="text-xl font-bold text-slate-900">
            Departments
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Employee distribution
          </p>

        </div>

      </div>

      {/* Donut Chart */}

      <div className="relative w-full h-[235px]">

        <ResponsiveContainer width="100%" height="100%">

          <PieChart>

            <Pie
              data={departmentData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="65%"
              outerRadius="90%"
              paddingAngle={3}
              stroke="none"
            />

            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
              }}
            />

          </PieChart>

        </ResponsiveContainer>

        {/* Center Text */}

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">

          <h2 className="text-3xl font-bold text-slate-900">

            {totalEmployees.toLocaleString("en-IN")}

          </h2>

          <p className="text-sm text-slate-500">

            Employees

          </p>

        </div>

      </div>

      {/* Department List */}

      <div className="space-y-3">

        {departmentData.map((item) => (

          <div
            key={item.name}
            className="flex items-center justify-between gap-2"
          >

            <div className="flex items-center gap-3">

              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{
                  backgroundColor: item.fill,
                }}
              ></span>

              <span className="text-sm font-medium text-slate-600">

                {item.name}

              </span>

            </div>

            <div className="flex items-center gap-3">

              <span className="font-semibold text-slate-900">

                {item.value}

              </span>

              <span className="text-sm text-slate-500 w-14 text-right">

                {totalEmployees > 0
                  ? ((item.value / totalEmployees) * 100).toFixed(1)
                  : "0.0"}%

              </span>

            </div>

          </div>

        ))}

      </div>

    </div>

  );
}

export default DepartmentChart;