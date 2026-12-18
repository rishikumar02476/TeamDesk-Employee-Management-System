import { useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { ChartColumn } from "lucide-react";

function AttendanceChart() {

  const [filter, setFilter] = useState("Weekly");

  const weeklyData = [
    {
      day: "Mon",
      Present: 1120,
      Absent: 78,
      Leave: 50,
    },
    {
      day: "Tue",
      Present: 1156,
      Absent: 54,
      Leave: 38,
    },
    {
      day: "Wed",
      Present: 1100,
      Absent: 98,
      Leave: 50,
    },
    {
      day: "Thu",
      Present: 1180,
      Absent: 38,
      Leave: 30,
    },
    {
      day: "Fri",
      Present: 1140,
      Absent: 68,
      Leave: 40,
    },
    {
      day: "Sat",
      Present: 1050,
      Absent: 118,
      Leave: 80,
    },
    {
      day: "Sun",
      Present: 980,
      Absent: 168,
      Leave: 100,
    },
  ];

  const monthlyData = [
    {
      day: "Jul",
      Present: 1050,
      Absent: 118,
      Leave: 80,
    },
    {
      day: "Aug",
      Present: 1090,
      Absent: 98,
      Leave: 60,
    },
    {
      day: "Sep",
      Present: 1110,
      Absent: 88,
      Leave: 50,
    },
    {
      day: "Oct",
      Present: 1140,
      Absent: 68,
      Leave: 40,
    },
    {
      day: "Nov",
      Present: 1130,
      Absent: 78,
      Leave: 40,
    },
    {
      day: "Dec",
      Present: 1156,
      Absent: 54,
      Leave: 38,
    },
  ];

  const chartData =
    filter === "Weekly" ? weeklyData : monthlyData;

  return (

    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 min-w-0">

      {/* Chart Header */}

      <div className="flex items-center justify-between gap-3 flex-wrap mb-6">

        <div className="flex items-center gap-3">

          <div className="bg-blue-50 p-3 rounded-xl">

            <ChartColumn
              size={24}
              className="text-blue-600"
            />

          </div>

          <div>

            <h2 className="text-xl font-bold text-slate-900">
              Attendance Overview
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              {filter === "Weekly"
                ? "Daily employee attendance"
                : "Monthly average daily attendance"}
            </p>

          </div>

        </div>

        {/* Filter */}

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Attendance period"
          className="border border-slate-200 bg-slate-50 rounded-xl px-4 py-2 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
        >

          <option value="Weekly">
            Weekly
          </option>

          <option value="Monthly">
            Monthly
          </option>

        </select>

      </div>

      {/* Bar Chart */}

      <div className="w-full h-[320px]">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart
            data={chartData}
            barGap={5}
          >

            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 13 }}
              dy={10}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 13 }}
              width={45}
            />

            <Tooltip
              cursor={{ fill: "#f8fafc" }}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              }}
            />

            <Legend
              iconType="circle"
              wrapperStyle={{
                paddingTop: "25px",
              }}
            />

            <Bar
              dataKey="Present"
              fill="#2563eb"
              radius={[5, 5, 0, 0]}
              maxBarSize={22}
            />

            <Bar
              dataKey="Absent"
              fill="#f43f5e"
              radius={[5, 5, 0, 0]}
              maxBarSize={22}
            />

            <Bar
              dataKey="Leave"
              fill="#f59e0b"
              radius={[5, 5, 0, 0]}
              maxBarSize={22}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </div>

  );
}

export default AttendanceChart;