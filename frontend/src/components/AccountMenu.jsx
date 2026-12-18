import { useState } from "react";

import {
  LogOut,
  ChevronDown,
  UserRound,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function AccountMenu() {
  const { user, logout } = useAuth();

  const [open, setOpen] = useState(false);

  const initials = (user?.name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex justify-end bg-white border-b border-slate-200 px-5 py-2">

      <div className="relative">

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-slate-50 transition"
        >

          <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-semibold flex items-center justify-center">

            {initials}

          </div>

          <div className="text-left">

            <p className="font-semibold text-sm text-slate-800">
              {user?.name}
            </p>

            <p className="text-xs capitalize text-slate-500">
              {user?.role}
            </p>

          </div>

          <ChevronDown
            size={17}
            className="text-slate-500"
          />

        </button>

        {open && (
          <div className="absolute right-0 top-full mt-2 w-64 bg-white shadow-xl rounded-2xl border border-slate-200 z-50 overflow-hidden">

            <div className="px-4 py-4 border-b border-slate-100">

              <div className="flex items-center gap-2 mb-2">

                <UserRound
                  size={18}
                  className="text-blue-600"
                />

                <p className="font-semibold text-slate-800">
                  My Account
                </p>

              </div>

              <p className="text-sm text-slate-700">
                {user?.name}
              </p>

              <p className="text-xs text-slate-500 break-all mt-1">
                {user?.email}
              </p>

              <span className="inline-block mt-3 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium capitalize">

                {user?.role}

              </span>

            </div>

            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-3 w-full px-4 py-4 text-red-600 font-medium hover:bg-red-50 transition"
            >

              <LogOut size={19} />

              Sign out

            </button>

          </div>
        )}

      </div>

    </div>
  );
}

export default AccountMenu;