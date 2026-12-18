import {
  UserPlus,
  CalendarCheck,
  Clock,
  Wallet,
  UserMinus,
  Activity,
} from "lucide-react";

function RecentActivity() {

  const activities = [
    {
      id: 1,
      title: "New Employee Joined",
      description: "Rishi Kumar joined Engineering",
      time: "5 minutes ago",
      icon: UserPlus,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      id: 2,
      title: "Attendance Marked",
      description: "Rahul Verma checked in",
      time: "20 minutes ago",
      icon: CalendarCheck,
      color: "bg-blue-50 text-blue-600",
    },
    {
      id: 3,
      title: "Leave Requested",
      description: "Aman Singh applied for leave",
      time: "1 hour ago",
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
    },
    {
      id: 4,
      title: "Salary Processed",
      description: "Monthly payroll completed",
      time: "3 hours ago",
      icon: Wallet,
      color: "bg-purple-50 text-purple-600",
    },
    {
      id: 5,
      title: "Employee Deactivated",
      description: "Neha Gupta's account deactivated",
      time: "Yesterday",
      icon: UserMinus,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (

    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 h-full">

      {/* Header */}

      <div className="flex items-center gap-3 mb-7">

        <div className="bg-indigo-50 p-3 rounded-xl">

          <Activity
            size={23}
            className="text-indigo-600"
          />

        </div>

        <div>

          <h2 className="text-xl font-bold text-slate-900">
            Recent Activity
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Latest organization updates
          </p>

        </div>

      </div>

      {/* Activity Timeline */}

      <div>

        {activities.map((item, index) => {

          const Icon = item.icon;

          return (

            <div
              key={item.id}
              className="relative flex gap-4 pb-6 last:pb-0"
            >

              {/* Timeline Vertical Line */}

              {index !== activities.length - 1 && (

                <div className="absolute left-[19px] top-10 bottom-0 w-0.5 bg-slate-200"></div>

              )}

              {/* Activity Icon */}

              <div
                className={`
                  relative z-10
                  w-10 h-10
                  rounded-full
                  flex items-center justify-center
                  shrink-0
                  ${item.color}
                `}
              >

                <Icon size={19} />

              </div>

              {/* Activity Details */}

              <div>

                <h3 className="text-[15px] font-semibold text-slate-900">

                  {item.title}

                </h3>

                <p className="text-sm text-slate-600 mt-1">

                  {item.description}

                </p>

                <p className="text-xs text-slate-400 mt-1">

                  {item.time}

                </p>

              </div>

            </div>

          );

        })}

      </div>

    </div>

  );
}

export default RecentActivity;