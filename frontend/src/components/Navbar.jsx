import { useState } from "react";

import {

  Link,

  useNavigate,

} from "react-router-dom";

import {

  Search,

  Bell,

  CalendarDays,

  ChevronDown,

  Settings,

  LogOut,

} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {

  useRead,

  Notice,

} from "./Workspace";

function Navbar({ employees = [] }) {

  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const role = user.role.toLowerCase();

  const isManagement =

    role === "admin" || role === "hr";

  const [menu, setMenu] = useState("");

  const [search, setSearch] = useState("");

  // ======================================
  // USER INFORMATION
  // ======================================

  const initials = user.name

    .trim()

    .split(/\s+/)

    .slice(0, 2)

    .map((word) => word[0])

    .join("")

    .toUpperCase();

  const roleNames = {

    admin: "Administrator",

    hr: "HR Manager",

    employee: "Employee",

  };

  // ======================================
  // CURRENT DATE
  // ======================================

  const today = new Date().toLocaleDateString(

    "en-IN",

    {

      weekday: "short",

      day: "numeric",

      month: "short",

      year: "numeric",

      timeZone: "Asia/Kolkata",

    }

  );

  // ======================================
  // EMPLOYEE SEARCH
  // ======================================

  const keyword = search.trim().toLowerCase();

  const matches = employees

    .filter((employee) => {

      const text =
        `${employee.name} ${employee.employeeId}`;

      return text
        .toLowerCase()
        .includes(keyword);

    })

    .slice(0, 6);

  // ======================================
  // ACTIVITIES
  // ======================================

  const feed = useRead(

    isManagement && menu === "bell"

      ? "/dashboard/activities"

      : null

  );

  // ======================================
  // DROPDOWN DESIGN
  // ======================================

  const dropdown = `
    absolute top-full mt-3
    right-0 w-80 max-w-full
    p-3 rounded-2xl
    shadow-xl border border-slate-200
    bg-white max-h-[60dvh]
    overflow-auto z-50
    wrap-anywhere
  `;

  function toggleMenu(key) {

    setMenu((previous) =>

      previous === key ? "" : key

    );

  }

  function handleLogout() {

    logout();

    navigate("/login", {

      replace: true,

    });

  }

  return (

    <div

      className="relative flex flex-1 min-w-0 items-center gap-2 sm:gap-4 lg:gap-6"

      onBlur={(event) => {

        if (

          !event.currentTarget.contains(

            event.relatedTarget

          )

        ) {

          setMenu("");

        }

      }}

      onKeyDown={(event) => {

        if (event.key === "Escape") {

          setMenu("");

        }

      }}

    >

      {/* Employee Search */}

      {isManagement ? (

        <div className="flex-1 min-w-0 max-w-md">

          <Search

            className="absolute top-3.5 left-3 text-slate-500 pointer-events-none"

            size={19}

          />

          <input

            type="search"

            aria-label="Search employees"

            placeholder="Search employees..."

            className="w-full bg-slate-50 rounded-xl border border-slate-200 pl-10 pr-3 py-3 outline-none focus:ring-2 focus:ring-blue-500"

            value={search}

            onFocus={() => setMenu("search")}

            onChange={(event) => {

              setSearch(event.target.value);

              setMenu("search");

            }}

          />

          {menu === "search" && keyword && (

            <div className={`${dropdown} left-0`}>

              {matches.length > 0 ? (

                matches.map((employee) => (

                  <Link

                    key={employee.id}

                    to={`/employees/${employee.id}`}

                    className="block p-3 hover:bg-blue-50 rounded-xl"

                    onClick={() => {

                      setMenu("");

                      setSearch("");

                    }}

                  >

                    <p className="font-semibold">

                      {employee.name}

                    </p>

                    <p className="text-sm text-slate-500">

                      {employee.employeeId}

                    </p>

                  </Link>

                ))

              ) : (

                <p className="p-3 text-slate-500">

                  No employee found

                </p>

              )}

            </div>

          )}

        </div>

      ) : (

        <h2 className="text-lg font-bold">

          TeamDesk

        </h2>

      )}

      {/* Date */}

      <div className="ml-auto hidden xl:flex items-center gap-2 text-slate-700 whitespace-nowrap">

        <CalendarDays size={19} />

        <span className="text-sm font-medium">

          {today}

        </span>

      </div>

      {/* Notification Bell */}

      {isManagement && (

        <button

          type="button"

          aria-label="Recent activity"

          aria-expanded={menu === "bell"}

          className="p-2 ml-auto xl:ml-0 hover:bg-blue-50 text-slate-700 rounded-xl cursor-pointer"

          onClick={() => toggleMenu("bell")}

        >

          <Bell size={23} />

        </button>

      )}

      {/* Notification Dropdown */}

      {menu === "bell" && (

        <div className={dropdown}>

          <h3 className="font-bold text-lg p-3 border-b border-slate-100">

            Recent Activity

          </h3>

          <Notice query={feed} />

          {feed.data?.activities.map(
            (activity) => (

              <div

                key={activity.id}

                className="py-4 px-2 border-b border-slate-100"

              >

                <h4 className="font-semibold text-sm">

                  {activity.title}

                </h4>

                <p className="text-sm text-slate-500 mt-1">

                  {activity.message}

                </p>

                <p className="text-xs text-slate-400 mt-2">

                  {new Date(

                    activity.timestamp

                  ).toLocaleString("en-IN")}

                </p>

              </div>

            )

          )}

          {feed.data?.activities.length === 0 && (

            <p className="p-5 text-center text-slate-500">

              No recent activity

            </p>

          )}

        </div>

      )}

      {/* Divider */}

      <div className="hidden md:block h-9 w-px bg-slate-200" />

      {/* Profile Button */}

      <button

        type="button"

        aria-label="Account"

        aria-expanded={menu === "profile"}

        onClick={() => toggleMenu("profile")}

        className="flex items-center gap-2 lg:gap-3 ml-auto xl:ml-0 cursor-pointer shrink-0"

      >

        <div className="relative">

          {user.profileImage ? (

            <img

              src={user.profileImage}

              alt="Profile"

              className="w-11 h-11 rounded-full object-cover border-2 border-blue-100"

            />

          ) : (

            <div className="w-11 h-11 rounded-full bg-blue-700 text-white font-bold grid place-items-center">

              {initials}

            </div>

          )}

          <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />

        </div>

        <div className="hidden md:block text-left max-w-44">

          <p className="font-semibold text-slate-900 truncate">

            {user.name}

          </p>

          <p className="text-sm text-slate-500">

            {roleNames[role]}

          </p>

        </div>

        <ChevronDown

          size={17}

          className={`text-slate-500 transition-transform ${
            menu === "profile"
              ? "rotate-180"
              : ""
          }`}

        />

      </button>

      {/* Profile Dropdown */}

      {menu === "profile" && (

        <div className={dropdown}>

          <div className="p-3 border-b border-slate-100">

            <h3 className="font-semibold">

              {user.name}

            </h3>

            <p className="text-sm text-slate-500 break-all mt-1">

              {user.email}

            </p>

          </div>

          <Link

            to="/settings"

            onClick={() => setMenu("")}

            className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-100"

          >

            <Settings size={19} />

            Account Settings

          </Link>

          <button

            type="button"

            onClick={handleLogout}

            className="flex items-center gap-3 w-full p-3 text-red-600 rounded-xl hover:bg-red-50 cursor-pointer"

          >

            <LogOut size={19} />

            Logout

          </button>

        </div>

      )}

    </div>

  );

}

export default Navbar;