import {
  Component,
  useEffect,
  useState,
} from "react";

import {
  useLocation,
  Link,
} from "react-router-dom";

import {
  Layers,
  RefreshCw,
  House,
  WifiOff,
  TriangleAlert,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

// ========================================
// PROFESSIONAL PAGE LOADER
// ========================================

export function PageLoader() {

  return (

    <div
      role="status"
      aria-live="polite"
      className="
        min-h-[65dvh]
        flex items-center
        justify-center
        p-6
      "
    >

      <div className="text-center">

        {/* TeamDesk Logo */}

        <div
          className="
            relative
            w-20 h-20
            mx-auto mb-6
          "
        >

          <div
            className="
              absolute inset-0
              rounded-3xl
              bg-blue-500
              opacity-20
              motion-safe:animate-ping
            "
          />

          <div
            className="
              relative
              w-20 h-20
              rounded-3xl
              bg-blue-600
              flex items-center
              justify-center
              shadow-xl
              shadow-blue-500/20
            "
          >

            <Layers
              size={40}
              className="text-white"
            />

          </div>

        </div>

        <h1
          className="
            text-3xl font-bold
            tracking-tight
            text-slate-900
          "
        >
          TeamDesk
        </h1>

        <p className="text-slate-500 mt-2">
          HR Management Platform
        </p>

        <div
          className="
            flex items-center
            justify-center
            gap-3 mt-7
          "
        >

          <LoaderCircle
            size={22}
            className="
              motion-safe:animate-spin
              text-blue-600
            "
          />

          <p className="text-sm text-slate-500">
            Loading your workspace...
          </p>

        </div>

      </div>

    </div>

  );

}

// ========================================
// ERROR BOUNDARY
// ========================================

export class ErrorBoundary extends Component {

  constructor(props) {

    super(props);

    this.state = {
      hasError: false,
    };

  }

  static getDerivedStateFromError() {

    return {
      hasError: true,
    };

  }

  componentDidCatch(error, errorInfo) {

    if (import.meta.env.DEV) {

      console.error(
        "TeamDesk application error:",
        error,
        errorInfo
      );

    }

  }

  componentDidUpdate(previousProps) {

    if (
      this.state.hasError &&
      previousProps.resetKey !==
        this.props.resetKey
    ) {

      this.setState({
        hasError: false,
      });

    }

  }

  render() {

    if (this.state.hasError) {

      return (

        <div
          role="alert"
          className="
            min-h-[75dvh]
            flex items-center
            justify-center
            p-5
          "
        >

          <div
            className="
              w-full max-w-lg
              bg-white
              border border-slate-200
              rounded-3xl
              shadow-sm
              p-7 sm:p-10
              text-center
            "
          >

            <div
              className="
                w-20 h-20
                mx-auto
                rounded-2xl
                bg-red-50
                flex items-center
                justify-center
              "
            >

              <TriangleAlert
                size={38}
                className="text-red-600"
              />

            </div>

            <h1
              className="
                text-2xl font-bold
                text-slate-900 mt-6
              "
            >
              Something went wrong
            </h1>

            <p
              className="
                text-slate-500
                mt-3 leading-7
              "
            >
              We couldn't load this page.
              Please refresh or return to your dashboard.
            </p>

            <div
              className="
                flex flex-col
                sm:flex-row
                justify-center
                gap-3 mt-7
              "
            >

              <button
                type="button"
                onClick={() =>
                  window.location.reload()
                }
                className="
                  flex items-center
                  justify-center gap-2
                  rounded-xl
                  bg-blue-600
                  hover:bg-blue-700
                  text-white
                  px-5 py-3
                  font-medium
                  cursor-pointer
                "
              >

                <RefreshCw size={18} />

                Refresh Page

              </button>

              <a
                href="/"
                className="
                  flex items-center
                  justify-center gap-2
                  rounded-xl
                  border border-slate-300
                  text-slate-700
                  px-5 py-3
                  font-medium
                  hover:bg-slate-50
                "
              >

                <House size={18} />

                Dashboard

              </a>

            </div>

          </div>

        </div>

      );

    }

    return this.props.children;

  }

}

// ========================================
// ROUTE ERROR PROTECTION
// ========================================

export function RouteErrorBoundary({
  children,
}) {

  const location = useLocation();

  return (

    <ErrorBoundary resetKey={location.key}>

      {children}

    </ErrorBoundary>

  );

}

// ========================================
// DYNAMIC PAGE TITLE
// ========================================

const pageTitles = {

  "/": "Dashboard",

  "/login": "Sign In",

  "/activate": "Activate Account",

  "/forgot-password": "Reset Password",

  "/employees": "Employees",

  "/departments": "Departments",

  "/attendance": "Attendance",

  "/leave": "Leave Management",

  "/payroll": "Payroll",

  "/reports": "Reports",

  "/settings": "Account Settings",

};

// ========================================
// ROUTE AND SCROLL MANAGEMENT
// ========================================

export function RouteManager() {

  const { pathname } = useLocation();

  useEffect(() => {

    const cleanPath =
      pathname.replace(/\/+$/, "") || "/";

    let title = pageTitles[cleanPath];

    if (
      /^\/employees\/[^/]+$/.test(cleanPath)
    ) {

      title = "Employee Profile";

    }

    document.title =
      `${title || "Page Not Found"} | TeamDesk`;

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });

  }, [pathname]);

  return null;

}

// ========================================
// INTERNET CONNECTION NOTIFICATION
// ========================================

export function NetworkStatus() {

  const [offline, setOffline] = useState(
    () => !navigator.onLine
  );

  useEffect(() => {

    function handleOffline() {

      setOffline(true);

      toast.error(
        "Internet connection lost.",
        {
          id: "network-status",
          duration: 4000,
        }
      );

    }

    function handleOnline() {

      setOffline(false);

      toast.success(
        "Internet connection restored.",
        {
          id: "network-status",
          duration: 3000,
        }
      );

    }

    window.addEventListener(
      "offline",
      handleOffline
    );

    window.addEventListener(
      "online",
      handleOnline
    );

    return () => {

      window.removeEventListener(
        "offline",
        handleOffline
      );

      window.removeEventListener(
        "online",
        handleOnline
      );

    };

  }, []);

  if (!offline) return null;

  return (

    <div
      role="status"
      aria-live="polite"
      className="
        fixed bottom-4
        left-4 right-4
        sm:left-auto
        sm:right-6
        sm:max-w-sm
        z-[100]
        bg-slate-900
        text-white
        rounded-2xl
        shadow-2xl
        p-4
        flex items-center
        gap-4
      "
    >

      <div
        className="
          bg-red-500/20
          rounded-xl p-3
          shrink-0
        "
      >

        <WifiOff
          size={24}
          className="text-red-400"
        />

      </div>

      <div>

        <h3 className="font-semibold">
          You're offline
        </h3>

        <p className="text-sm text-slate-300 mt-1">
          Check your internet connection.
        </p>

      </div>

    </div>

  );

}