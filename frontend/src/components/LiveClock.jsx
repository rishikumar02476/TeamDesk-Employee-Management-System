import { Clock3 } from "lucide-react";

function LiveClock({ currentTime }) {

  const time = currentTime.toLocaleTimeString("en-IN", {

    hour: "2-digit",

    minute: "2-digit",

    second: "2-digit",

    hour12: true,

  });

  const date = currentTime.toLocaleDateString("en-IN", {

    weekday: "long",

    day: "2-digit",

    month: "long",

    year: "numeric",

  });

  return (

    <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-5">

      {/* Clock Icon */}

      <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center shrink-0">

        <Clock3 size={30} className="text-white" />

      </div>

      {/* Time and Date */}

      <div>

        <div className="flex items-center gap-2">

          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>

          <p className="text-xs font-semibold text-blue-100 tracking-widest">

            LIVE CLOCK

          </p>

        </div>

        <h2 className="text-2xl md:text-3xl text-white font-bold mt-2 tabular-nums">

          {time}

        </h2>

        <p className="text-sm text-blue-100 mt-1">

          {date}

        </p>

      </div>

    </div>

  );

}

export default LiveClock;