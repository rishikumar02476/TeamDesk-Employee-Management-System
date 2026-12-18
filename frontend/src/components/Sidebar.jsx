import { useState } from "react";

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  CalendarDays,
  Wallet,
  ChartColumn,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Layers,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  const { user, logout } = useAuth();

  const navigate = useNavigate();

  // User Information

  const userName = user?.name?.trim() || "User";

  const role = user?.role?.toLowerCase();

  const roleNames = {
    admin: "Administrator",
    hr: "HR Manager",
    employee: "Employee",
  };

  const userRole = roleNames[role] || "User";

  const initials = userName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  // Role Based Menu Items

  const menuItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      path: "/",
      roles: ["admin", "hr", "employee"],
    },

    {
      name: "Employees",
      icon: Users,
      path: "/employees",
      roles: ["admin", "hr"],
    },

    {
      name: "Departments",
      icon: Building2,
      path: "/departments",
      roles: ["admin", "hr"],
    },

    {
      name: "Attendance",
      icon: CalendarCheck,
      path: "/attendance",
      roles: ["admin", "hr", "employee"],
    },

    {
      name: "Leave Management",
      icon: CalendarDays,
      path: "/leave",
      roles: ["admin", "hr", "employee"],
    },

    {
      name: "Payroll",
      icon: Wallet,
      path: "/payroll",
      roles: ["admin"],
    },

    {
      name: "Reports",
      icon: ChartColumn,
      path: "/reports",
      roles: ["admin", "hr"],
    },

    {
      name: "Settings",
      icon: Settings,
      path: "/settings",
      roles: ["admin", "hr", "employee"],
    },
  ];

  const visibleMenus = menuItems.filter((item) =>
    item.roles.includes(role)
  );

  // Logout

  function handleLogout() {
    logout();

    navigate("/login", { replace: true });
  }

  return (
    <aside
      className={`
        ${collapsed ? "w-20" : "w-64"}
        bg-[#101828] text-white
        h-screen sticky top-0
        flex flex-col shrink-0
        transition-all duration-300
      `}
    >

      {/* Logo Section */}

      <div
        className={`
          flex items-center
          ${
            collapsed
              ? "justify-center"
              : "justify-between"
          }
          p-5 border-b border-slate-700
        `}
      >

        {!collapsed && (
          <div className="flex items-center gap-3">

            <div className="bg-blue-600 p-2 rounded-xl">

              <Layers size={25} />

            </div>

            <div>

              <h1 className="text-xl font-bold tracking-wide">
                TeamDesk
              </h1>

              <p className="text-xs text-slate-400">
                HR Management
              </p>

            </div>

          </div>
        )}

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={
            collapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          className="p-2 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer"
        >

          {collapsed ? (
            <ChevronRight size={22} />
          ) : (
            <ChevronLeft size={22} />
          )}

        </button>

      </div>

      {/* Menu Section */}

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-2">

        {!collapsed && (
          <p className="text-xs font-semibold text-slate-400 tracking-widest px-4 mb-4">

            MAIN MENU

          </p>
        )}

        {visibleMenus.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              title={item.name}
              aria-label={item.name}
              className={({ isActive }) => `
                flex items-center gap-3
                w-full px-4 py-3.5 rounded-xl
                text-[15px] font-medium
                transition-all duration-200

                ${collapsed ? "justify-center" : ""}

                ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }
              `}
            >

              <Icon
                size={22}
                className="shrink-0"
              />

              {!collapsed && (
                <span className="whitespace-nowrap">
                  {item.name}
                </span>
              )}

            </NavLink>
          );
        })}

      </nav>

      {/* User Profile Section */}

      <div className="border-t border-slate-700 p-4">

        <div
          className={`
            flex items-center gap-3 mb-4
            ${collapsed ? "justify-center" : ""}
          `}
        >

          <div
            className="relative shrink-0"
            title={userName}
          >

            <div className="w-11 h-11 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white">

              {initials}

            </div>

            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-slate-900" />

          </div>

          {!collapsed && (
            <div className="min-w-0">

              <h3 className="font-semibold text-[15px] text-white truncate">
                {userName}
              </h3>

              <p className="text-xs text-slate-400">
                {userRole}
              </p>

            </div>
          )}

        </div>

        {/* Working Logout Button */}

        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
          className="flex items-center justify-center gap-3 w-full py-3 rounded-xl text-red-400 bg-red-500/10 hover:bg-red-500/20 hover:text-red-300 transition-all duration-200 cursor-pointer"
        >

          <LogOut size={21} />

          {!collapsed && (
            <span className="font-medium">
              Logout
            </span>
          )}

        </button>

      </div>

    </aside>
  );
}

export default Sidebar;