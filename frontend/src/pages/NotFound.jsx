import { Link } from "react-router-dom";

import {
  Layers,
  House,
  ArrowLeft,
  FileQuestion,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function NotFound() {

  const { user } = useAuth();

  const themeKey =
    "teamdesk.theme." +
    (
      user?.id ||
      user?._id ||
      user?.email
    );

  let darkMode = false;

  try {

    darkMode =
      Boolean(user) &&
      localStorage.getItem(themeKey) === "dark";

  } catch {

    darkMode = false;

  }

  return (

    <main
      data-mode={darkMode ? "dark" : "light"}
      className="
        min-h-dvh
        flex flex-col
        items-center
        justify-center
        px-5 py-10
      "
    >

      {/* Brand */}

      <div className="flex items-center gap-3 mb-10">

        <div className="p-3 bg-blue-600 rounded-2xl">

          <Layers
            size={28}
            className="text-white"
          />

        </div>

        <div>

          <h1 className="text-2xl font-bold text-slate-900">
            TeamDesk
          </h1>

          <p className="text-xs text-slate-500">
            HR Management Platform
          </p>

        </div>

      </div>

      {/* Main Card */}

      <section
        className="
          w-full max-w-xl
          bg-white
          rounded-3xl
          border border-slate-200
          shadow-sm
          p-7 sm:p-12
          text-center
        "
      >

        <div
          className="
            w-20 h-20
            bg-blue-50
            rounded-3xl
            flex items-center
            justify-center
            mx-auto
          "
        >

          <FileQuestion
            size={42}
            className="text-blue-600"
          />

        </div>

        <h2
          className="
            text-7xl sm:text-9xl
            font-bold tracking-tight
            text-blue-600
            mt-6
          "
        >
          404
        </h2>

        <h3 className="text-2xl font-bold text-slate-900 mt-5">
          Page not found
        </h3>

        <p className="text-slate-500 mt-4 leading-7">

          The page you're looking for may have
          been moved, removed or does not exist.

        </p>

        {/* Action Buttons */}

        <div
          className="
            flex flex-col
            sm:flex-row
            justify-center
            gap-3 mt-8
          "
        >

          <Link
            to={user ? "/" : "/login"}
            className="
              flex items-center
              justify-center gap-2
              rounded-xl
              bg-blue-600
              hover:bg-blue-700
              text-white
              px-6 py-3
              font-medium
              transition
            "
          >

            <House size={19} />

            {user
              ? "Go to Dashboard"
              : "Go to Login"}

          </Link>

          <button
            type="button"
            onClick={() => {

              if (window.history.state?.idx > 0) {

                window.history.back();

              } else {

                window.location.assign(
                  user ? "/" : "/login"
                );

              }

            }}
            className="
              flex items-center
              justify-center gap-2
              rounded-xl
              border border-slate-300
              text-slate-700
              px-6 py-3
              font-medium
              hover:bg-slate-50
              cursor-pointer
            "
          >

            <ArrowLeft size={19} />

            Go Back

          </button>

        </div>

      </section>

      {/* Footer */}

      <p className="text-sm text-slate-500 mt-8 text-center">

        VividNex Innovations Private Limited

      </p>

    </main>

  );

}

export default NotFound;