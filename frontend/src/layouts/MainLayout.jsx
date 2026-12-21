import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";

import Navbar from "../components/Navbar";

import Sidebar from "../components/Sidebar";

import { useAuth } from "../context/AuthContext";

import {
  DepartmentProvider,
} from "../context/DepartmentContext";

import useDirectory from "../hooks/useDirectory";

import "../theme.css";

import "../phone.css";

function MainLayout() {

  const { user } = useAuth();

  const location = useLocation();

  const drawer = useRef(null);

  const role = user?.role?.toLowerCase();

  const isAdmin = role === "admin";

  const isManagement =
    isAdmin || role === "hr";

  const directory = useDirectory(
    isManagement,
    isAdmin,
    false
  );

  const themeKey =
    "teamdesk.theme." +
    (
      user?.id ||
      user?._id ||
      user?.email
    );

  const [darkMode, setDarkMode] = useState(() => {

    try {

      return (
        localStorage.getItem(themeKey) === "dark"
      );

    } catch {

      return false;

    }

  });

  function toggleTheme() {

    const nextMode = !darkMode;

    setDarkMode(nextMode);

    try {

      localStorage.setItem(
        themeKey,
        nextMode ? "dark" : "light"
      );

    } catch {

    }

  }

  function openSidebar() {

    if (
      drawer.current &&
      !drawer.current.open
    ) {

      drawer.current.showModal();

    }

  }

  function closeSidebar() {

    drawer.current?.close();

  }

  useEffect(() => {

    drawer.current?.close();

  }, [location.pathname]);

  useEffect(() => {

    const desktop = window.matchMedia(
      "(min-width: 64rem)"
    );

    function handleResize() {

      if (desktop.matches) {

        drawer.current?.close();

      }

    }

    desktop.addEventListener(
      "change",
      handleResize
    );

    return () => {

      desktop.removeEventListener(
        "change",
        handleResize
      );

    };

  }, []);

  return (

    <DepartmentProvider enabled={isManagement}>

      <div
        className="
          td-shell
          flex
          min-h-dvh
          bg-[#f5f7fb]
        "
      >

        <div className="hidden lg:block">

          <Sidebar />

        </div>

        <dialog
          ref={drawer}
          aria-label="Navigation"
          className="td-drawer"
          onClick={(event) => {

            if (
              event.target === event.currentTarget ||
              event.target.closest("a")
            ) {

              closeSidebar();

            }

          }}
        >

          <div className="flex items-start">

            <Sidebar />

            <button
              type="button"
              onClick={closeSidebar}
              aria-label="Close menu"
              className="
                p-3
                text-white
                shrink-0
                cursor-pointer
                hover:bg-slate-800
                rounded-xl
              "
            >

              <X size={24} />

            </button>

          </div>

        </dialog>

        <main
          data-mode={
            darkMode ? "dark" : "light"
          }
          className="flex-1 min-w-0"
        >

          <header
            className="
              td-top
              sticky top-0 z-30
              flex items-center
              gap-1 sm:gap-3
              bg-white
              border-b border-slate-200
              p-2
              lg:px-7 lg:py-3
            "
          >

            <button
              type="button"
              onClick={openSidebar}
              aria-label="Open menu"
              aria-haspopup="dialog"
              className="
                lg:hidden
                grid place-items-center
                size-11 shrink-0
                rounded-xl
                cursor-pointer
                hover:bg-slate-100
                transition
              "
            >

              <Menu size={24} />

            </button>

            <div className="flex flex-1 min-w-0">

              <Navbar
                employees={directory.rows}
              />

            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Dark mode"
              aria-pressed={darkMode}
              title={
                darkMode
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="
                theme-toggle
                grid place-items-center
                size-11 shrink-0
                rounded-xl
                border border-slate-200
                cursor-pointer
                transition
              "
            >

              {darkMode ? (

                <Sun
                  size={21}
                  className="text-amber-300"
                />

              ) : (

                <Moon
                  size={21}
                  className="text-slate-700"
                />

              )}

            </button>

          </header>

          <Outlet context={directory} />

        </main>

      </div>

    </DepartmentProvider>

  );

}

export default MainLayout;