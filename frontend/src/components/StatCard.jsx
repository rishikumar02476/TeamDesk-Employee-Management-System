import {
  TrendingUp,
  TrendingDown,
} from "lucide-react";

function StatCard({
  title,
  value,
  icon: Icon,
  iconBg,
  iconColor,
  percentage,
  isPositive,
  description,
}) {

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">

      {/* Title and Icon */}

      <div className="flex items-center justify-between">

        <p className="text-slate-500 text-base font-medium">
          {title}
        </p>

        <div
          className={`
            p-3 rounded-xl
            ${iconBg}
          `}
        >
          <Icon
            size={25}
            className={iconColor}
          />
        </div>

      </div>

      {/* Total Value */}

      <div className="mt-5">

        <h2 className="text-4xl font-bold text-slate-900">
          {value}
        </h2>

      </div>

      {/* Growth Percentage */}

      <div className="flex items-center gap-2 mt-5 flex-wrap">

        <div
          className={`
            flex items-center gap-1
            px-2 py-1 rounded-lg
            text-sm font-semibold

            ${
              isPositive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-600"
            }
          `}
        >

          {isPositive ? (
            <TrendingUp size={16} />
          ) : (
            <TrendingDown size={16} />
          )}

          {percentage}

        </div>

        <span className="text-sm text-slate-500">
          {description}
        </span>

      </div>

    </div>
  );
}

export default StatCard;