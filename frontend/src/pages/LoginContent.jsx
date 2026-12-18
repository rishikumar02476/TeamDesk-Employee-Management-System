import { useState } from "react";

import {
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Layers3,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  Users,
  CalendarCheck,
  TrendingUp,
  CircleAlert,
  CheckCircle2,
  ArrowUpRight,
  Building2,
  LayoutDashboard,
  ChartColumn,
  Wallet,
  Settings,
  Bell,
  Search,
  Fingerprint,
  KeyRound,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const EMAIL_STORAGE_KEY = "teamdesk_remembered_email";

function getRememberedEmail() {
  try {
    return localStorage.getItem(EMAIL_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function Login() {
  const navigate = useNavigate();

  const location = useLocation();

  const {
    login,
    loading,
    isAuthenticated,
  } = useAuth();

  const [email, setEmail] = useState(
    getRememberedEmail
  );

  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [rememberEmail, setRememberEmail] =
    useState(() => Boolean(getRememberedEmail()));

  const [stay, setStay] = useState(false);

  const [capsLock, setCapsLock] = useState(false);

  const [error, setError] = useState("");

  const [helpMessage, setHelpMessage] =
    useState("");

  const from = location.state?.from;

  const destination = from?.pathname
    ? `${from.pathname}${from.search || ""}`
    : "/";

  const chartData = [
    { day: "Mon", value: 65 },
    { day: "Tue", value: 82 },
    { day: "Wed", value: 72 },
    { day: "Thu", value: 95 },
    { day: "Fri", value: 88 },
    { day: "Sat", value: 55 },
    { day: "Sun", value: 38 },
  ];

  const miniMenu = [
    LayoutDashboard,
    Users,
    CalendarCheck,
    Wallet,
    ChartColumn,
    Settings,
  ];

  const avatars = [
    {
      name: "RK",
      color: "bg-blue-500",
    },
    {
      name: "AS",
      color: "bg-purple-500",
    },
    {
      name: "PV",
      color: "bg-emerald-500",
    },
    {
      name: "SG",
      color: "bg-orange-500",
    },
  ];

  if (isAuthenticated) {
    return (
      <Navigate
        to={destination}
        replace
      />
    );
  }

  function checkCapsLock(event) {
    setCapsLock(
      event.getModifierState("CapsLock")
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");

    setHelpMessage("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError(
        "Please enter your email and password."
      );

      return;
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setError(
        "Please enter a valid email address."
      );

      return;
    }

    try {
      await login(cleanEmail, password, stay);

      try {
        if (rememberEmail) {
          localStorage.setItem(
            EMAIL_STORAGE_KEY,
            cleanEmail
          );
        } else {
          localStorage.removeItem(
            EMAIL_STORAGE_KEY
          );
        }
      } catch {
        // Login remains available if storage is disabled.
      }

      navigate(destination, {
        replace: true,
      });

    } catch (error) {
      const status = error.response?.status;

      if (status === 401) {
        setError(
          "Incorrect email or password. Please try again."
        );

      } else if (status === 403) {
        setError(
          "Your account is inactive. Contact your administrator."
        );

      } else if (status === 429) {
        setError(
          "Too many login attempts. Please try again later."
        );

      } else if (
        error.code === "ECONNABORTED"
      ) {
        setError(
          "Request timed out. Please try again."
        );

      } else if (error.code === "ERR_NETWORK") {
        setError(
          "Unable to connect to the server. Please try again."
        );

      } else {
        setError(
          error.response?.data?.message ||
          "Unable to sign in. Please try again."
        );
      }
    }
  }

  return (
    <div className="min-h-screen flex bg-white text-slate-900">

      {/* Custom Animations */}

      <style>
        {`
          @keyframes teamdeskFloat {
            0%, 100% {
              transform: translateY(0);
            }

            50% {
              transform: translateY(-10px);
            }
          }

          @keyframes teamdeskFade {
            from {
              opacity: 0;
              transform: translateY(18px);
            }

            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes teamdeskBar {
            from {
              transform: scaleY(0);
            }

            to {
              transform: scaleY(1);
            }
          }

          .teamdesk-float {
            animation: teamdeskFloat 5s ease-in-out infinite;
          }

          .teamdesk-float-delay {
            animation: teamdeskFloat 6s ease-in-out infinite;
            animation-delay: 1s;
          }

          .teamdesk-fade {
            animation: teamdeskFade 0.6s ease-out both;
          }

          .teamdesk-bar {
            transform-origin: bottom;
            animation: teamdeskBar 0.8s ease-out both;
          }

          .teamdesk-grid {
            background-image:
              linear-gradient(
                rgba(255, 255, 255, 0.035) 1px,
                transparent 1px
              ),
              linear-gradient(
                90deg,
                rgba(255, 255, 255, 0.035) 1px,
                transparent 1px
              );

            background-size: 42px 42px;
          }

          @media (prefers-reduced-motion: reduce) {
            .teamdesk-float,
            .teamdesk-float-delay,
            .teamdesk-fade,
            .teamdesk-bar {
              animation: none;
            }
          }
        `}
      </style>

      {/* ===================================== */}
      {/* LEFT BRANDING SECTION */}
      {/* ===================================== */}

      <section
        className="
          hidden lg:flex lg:w-[52%]
          relative overflow-hidden
          flex-col justify-between
          px-10 xl:px-16 2xl:px-20
          py-10 text-white
        "
        style={{
          background:
            "linear-gradient(145deg, #071426 0%, #10274c 52%, #123e83 100%)",
        }}
      >

        {/* Background Grid */}

        <div className="absolute inset-0 teamdesk-grid" />

        {/* Background Glow */}

        <div className="absolute -top-44 -right-40 w-[550px] h-[550px] bg-blue-500/20 blur-3xl rounded-full" />

        <div className="absolute -bottom-48 -left-44 w-[550px] h-[550px] bg-indigo-500/20 blur-3xl rounded-full" />

        {/* Decorative Circles */}

        <div className="absolute right-[-240px] top-[10%] w-[650px] h-[650px] rounded-full border border-white/5" />

        <div className="absolute right-[-180px] top-[16%] w-[530px] h-[530px] rounded-full border border-white/5" />

        {/* Brand Header */}

        <div className="relative z-10 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="w-13 h-13 p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-950/30">

              <Layers3 size={29} />

            </div>

            <div>

              <h1 className="text-2xl font-bold tracking-tight">
                TeamDesk
              </h1>

              <p className="text-xs text-blue-200 tracking-wide mt-0.5">
                HR Management Platform
              </p>

            </div>

          </div>

          <div className="hidden xl:flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2">

            <Building2
              size={16}
              className="text-blue-300"
            />

            <span className="text-sm text-blue-100">
              VividNex
            </span>

          </div>

        </div>

        {/* Main Branding Content */}

        <div className="relative z-10 py-10 teamdesk-fade">

          <div className="max-w-xl">

            <p className="text-blue-300 text-xs font-semibold tracking-[3px] uppercase mb-5">

              Employee Management System

            </p>

            <h2 className="text-4xl xl:text-5xl 2xl:text-6xl font-bold leading-tight tracking-tight">

              Manage your team.

              <br />

              <span className="text-blue-300">
                Simplify your day.
              </span>

            </h2>

            <p className="text-slate-300 text-base xl:text-lg leading-relaxed mt-5 max-w-lg">

              Bring employees, attendance, leave and
              payroll together in one organized
              workspace.

            </p>

          </div>

          {/* ===================================== */}
          {/* MINI DASHBOARD ILLUSTRATION */}
          {/* ===================================== */}

          <div
            aria-hidden="true"
            className="relative mt-10 max-w-[550px] mx-auto px-5"
          >

            {/* Dashboard Glow */}

            <div className="absolute inset-4 bg-blue-400/20 rounded-3xl blur-3xl" />

            {/* Dashboard Container */}

            <div className="relative rounded-2xl p-2 bg-white/10 border border-white/20 shadow-2xl backdrop-blur-md">

              <div className="bg-[#f5f7fb] rounded-xl overflow-hidden">

                {/* Browser Header */}

                <div className="flex items-center justify-between bg-white px-4 py-3 border-b border-slate-100">

                  <div className="flex items-center gap-1.5">

                    <span className="w-2.5 h-2.5 rounded-full bg-red-400" />

                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />

                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />

                  </div>

                  <div className="flex items-center gap-2 bg-slate-100 rounded-md px-3 py-1">

                    <LockKeyhole
                      size={10}
                      className="text-slate-400"
                    />

                    <span className="text-[10px] text-slate-500">

                      TeamDesk Workspace

                    </span>

                  </div>

                  <div className="flex gap-2 items-center">

                    <Search
                      size={13}
                      className="text-slate-400"
                    />

                    <Bell
                      size={13}
                      className="text-slate-400"
                    />

                  </div>

                </div>

                {/* Mini Dashboard Layout */}

                <div className="flex">

                  {/* Mini Sidebar */}

                  <div className="w-12 bg-[#101828] flex flex-col items-center py-4 gap-4">

                    <div className="p-1.5 rounded-lg bg-blue-600">

                      <Layers3
                        size={16}
                        className="text-white"
                      />

                    </div>

                    {miniMenu.map((Icon, index) => (
                      <div
                        key={index}
                        className={`p-2 rounded-lg ${
                          index === 0
                            ? "bg-blue-600 text-white"
                            : "text-slate-400"
                        }`}
                      >

                        <Icon size={14} />

                      </div>
                    ))}

                  </div>

                  {/* Mini Main Content */}

                  <div className="flex-1 min-w-0 p-4">

                    <div className="flex items-center justify-between mb-4">

                      <div>

                        <h3 className="text-sm font-bold text-slate-900">

                          Dashboard Overview

                        </h3>

                        <p className="text-[10px] text-slate-500 mt-1">

                          Workforce snapshot

                        </p>

                      </div>

                      <div className="bg-blue-600 px-3 py-1.5 rounded-md text-white text-[10px]">

                        + Employee

                      </div>

                    </div>

                    {/* Mini Statistics */}

                    <div className="grid grid-cols-3 gap-2">

                      {[
                        {
                          title: "Employees",
                          value: "1,248",
                          Icon: Users,
                          color:
                            "bg-blue-50 text-blue-600",
                        },
                        {
                          title: "Present",
                          value: "1,156",
                          Icon: CalendarCheck,
                          color:
                            "bg-emerald-50 text-emerald-600",
                        },
                        {
                          title: "On Leave",
                          value: "38",
                          Icon: CalendarDaysIcon,
                          color:
                            "bg-orange-50 text-orange-600",
                        },
                      ].map((item) => {
                        const Icon = item.Icon;

                        return (
                          <div
                            key={item.title}
                            className="bg-white rounded-lg p-3 border border-slate-100"
                          >

                            <div className="flex items-center justify-between">

                              <span className="text-[10px] text-slate-500">

                                {item.title}

                              </span>

                              <div
                                className={`p-1 rounded-md ${item.color}`}
                              >

                                <Icon size={12} />

                              </div>

                            </div>

                            <h4 className="text-lg font-bold text-slate-900 mt-2">

                              {item.value}

                            </h4>

                          </div>
                        );
                      })}

                    </div>

                    {/* Mini Chart */}

                    <div className="bg-white border border-slate-100 rounded-xl mt-3 p-4">

                      <div className="flex items-center justify-between">

                        <div>

                          <h4 className="text-xs font-bold text-slate-800">

                            Attendance Overview

                          </h4>

                          <p className="text-[10px] text-slate-400 mt-1">

                            Weekly performance

                          </p>

                        </div>

                        <div className="flex items-center gap-1 text-emerald-600">

                          <TrendingUp size={13} />

                          <span className="text-[10px] font-semibold">

                            +8.2%

                          </span>

                        </div>

                      </div>

                      <div className="flex items-end justify-between gap-3 mt-5 h-24">

                        {chartData.map((item, index) => (
                          <div
                            key={item.day}
                            className="flex-1 flex flex-col items-center justify-end h-full gap-2"
                          >

                            <div className="w-full max-w-6 h-full flex items-end">

                              <div
                                className={`w-full rounded-t-md teamdesk-bar ${
                                  index === 3
                                    ? "bg-blue-700"
                                    : "bg-blue-400"
                                }`}
                                style={{
                                  height: `${item.value}%`,
                                  animationDelay:
                                    `${index * 0.08}s`,
                                }}
                              />

                            </div>

                            <span className="text-[9px] text-slate-500">

                              {item.day}

                            </span>

                          </div>
                        ))}

                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </div>

            {/* Floating Attendance Card */}

            <div className="absolute -right-2 -top-5 bg-white rounded-2xl px-4 py-3 shadow-xl teamdesk-float">

              <div className="flex items-center gap-3">

                <div className="bg-emerald-50 p-2 rounded-xl">

                  <CheckCircle2
                    size={23}
                    className="text-emerald-600"
                  />

                </div>

                <div>

                  <p className="text-[11px] text-slate-500">

                    Attendance

                  </p>

                  <h4 className="text-lg font-bold text-slate-900">

                    92.6%

                  </h4>

                </div>

              </div>

            </div>

            {/* Floating Team Card */}

            <div className="absolute -bottom-5 left-0 bg-white rounded-2xl px-4 py-3 shadow-xl teamdesk-float-delay">

              <div className="flex items-center gap-3">

                <div className="flex -space-x-2">

                  {avatars.map((avatar) => (
                    <div
                      key={avatar.name}
                      className={`w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white ${avatar.color}`}
                    >

                      {avatar.name}

                    </div>
                  ))}

                </div>

                <div>

                  <p className="text-xs font-bold text-slate-800">

                    Team Members

                  </p>

                  <p className="text-[10px] text-slate-500 mt-0.5">

                    Connected workspace

                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

        {/* Left Footer */}

        <div className="relative z-10 flex items-center justify-between mt-5">

          <div className="flex items-center gap-2 text-slate-300">

            <ShieldCheck size={17} />

            <span className="text-xs">

              VividNex Innovations Private Limited

            </span>

          </div>

          <span className="text-xs text-slate-400">
            TeamDesk v1.0
          </span>

        </div>

      </section>

      {/* ===================================== */}
      {/* RIGHT LOGIN SECTION */}
      {/* ===================================== */}

      <section className="w-full lg:w-[48%] bg-white flex flex-col justify-between px-6 sm:px-12 xl:px-20 py-8">

        {/* Mobile Header */}

        <div className="flex items-center justify-between">

          <div className="flex lg:hidden items-center gap-3">

            <div className="p-3 bg-blue-600 rounded-xl text-white">

              <Layers3 size={25} />

            </div>

            <div>

              <h1 className="text-xl font-bold text-slate-900">

                TeamDesk

              </h1>

              <p className="text-xs text-slate-500">

                VividNex Workspace

              </p>

            </div>

          </div>

          <div className="ml-auto flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-100 rounded-full">

            <ShieldCheck
              size={16}
              className="text-emerald-600"
            />

            <span className="text-xs font-semibold text-emerald-700">

              Employee Portal

            </span>

          </div>

        </div>

        {/* Login Form Container */}

        <div className="w-full max-w-md mx-auto py-10 teamdesk-fade">

          {/* Login Icon */}

          <div className="w-16 h-16 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center mb-7">

            <Fingerprint
              size={34}
              className="text-blue-600"
            />

          </div>

          {/* Heading */}

          <div className="mb-8">

            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">

              Welcome back

            </h2>

            <p className="text-slate-500 mt-3 text-base leading-relaxed">

              Sign in to access your TeamDesk workspace.

            </p>

          </div>

          {/* Error Message */}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 mb-5"
            >

              <CircleAlert
                size={20}
                className="text-red-600 shrink-0 mt-0.5"
              />

              <p className="text-sm font-medium text-red-700">

                {error}

              </p>

            </div>
          )}

          {/* Help Message */}

          {helpMessage && (
            <div
              role="status"
              className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-xl p-4 mb-5"
            >

              <ShieldCheck
                size={20}
                className="text-blue-600 shrink-0"
              />

              <p className="text-sm text-blue-800">

                {helpMessage}

              </p>

            </div>
          )}

          {/* Login Form */}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
            noValidate
          >

            {/* Email Address */}

            <div>

              <label
                htmlFor="email"
                className="block text-sm font-semibold text-slate-800 mb-2"
              >

                Work Email

              </label>

              <div className="relative group">

                <Mail
                  size={21}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  autoComplete="username"
                  placeholder="Enter your work email"
                  required
                  disabled={loading}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                    setHelpMessage("");
                  }}
                  className="
                    w-full h-14
                    pl-12 pr-4
                    rounded-xl
                    border border-slate-300
                    bg-slate-50/60
                    text-slate-900 text-base
                    placeholder:text-slate-400
                    outline-none
                    focus:bg-white
                    focus:ring-4
                    focus:ring-blue-50
                    focus:border-blue-500
                    transition-all duration-200
                    disabled:opacity-60
                  "
                />

              </div>

            </div>

            {/* Password */}

            <div>

              <label
                htmlFor="password"
                className="block text-sm font-semibold text-slate-800 mb-2"
              >

                Password

              </label>

              <div className="relative group">

                <LockKeyhole
                  size={21}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition"
                />

                <input
                  id="password"
                  name="password"
                  type={
                    showPassword ? "text" : "password"
                  }
                  value={password}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                  onKeyDown={checkCapsLock}
                  onKeyUp={checkCapsLock}
                  onBlur={() => setCapsLock(false)}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                    setHelpMessage("");
                  }}
                  className="
                    w-full h-14
                    pl-12 pr-14
                    rounded-xl
                    border border-slate-300
                    bg-slate-50/60
                    text-slate-900 text-base
                    placeholder:text-slate-400
                    outline-none
                    focus:bg-white
                    focus:ring-4
                    focus:ring-blue-50
                    focus:border-blue-500
                    transition-all duration-200
                    disabled:opacity-60
                  "
                />

                {/* Show Hide Password */}

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition cursor-pointer"
                >

                  {showPassword ? (
                    <EyeOff size={21} />
                  ) : (
                    <Eye size={21} />
                  )}

                </button>

              </div>

              {/* Caps Lock Warning */}

              {capsLock && (
                <div className="flex items-center gap-2 mt-2 text-orange-600 text-sm">

                  <CircleAlert size={16} />

                  Caps Lock is on

                </div>
              )}

            </div>

            <label className="flex gap-2.5 items-center text-sm font-medium text-slate-700 cursor-pointer">

  <input
    type="checkbox"
    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
    checked={stay}
    onChange={(event) =>
      setStay(event.target.checked)
    }
  />

  Stay signed in for 7 days

</label>

{/* Remember Email */}

            <div className="flex items-center justify-between gap-3 flex-wrap">

              <label className="flex items-center gap-2.5 cursor-pointer">

                <input
                  type="checkbox"
                  checked={rememberEmail}
                  onChange={(event) => {
                    const checked =
                      event.target.checked;

                    setRememberEmail(checked);

                    if (!checked) {
                      try {
                        localStorage.removeItem(
                          EMAIL_STORAGE_KEY
                        );
                      } catch {
                        // Ignore unavailable browser storage.
                      }
                    }
                  }}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />

                <span className="text-sm font-medium text-slate-600">

                  Remember my email

                </span>

              </label>

              {/* Forgot Password */}

              <button
                type="button"
                onClick={() => {
                  setError("");

                  navigate("/forgot-password");
                }}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline transition cursor-pointer"
              >

                Forgot password?

              </button>

            </div>

            {/* Login Button */}

            <button
              type="submit"
              disabled={loading}
              className="
                group
                w-full h-14
                flex items-center justify-center
                gap-3
                rounded-xl
                bg-gradient-to-r
                from-blue-600
                to-blue-700
                hover:from-blue-700
                hover:to-blue-800
                text-white
                font-semibold
                text-base
                shadow-lg shadow-blue-200
                transition-all duration-300
                hover:shadow-xl
                hover:shadow-blue-200
                active:scale-[0.99]
                disabled:opacity-60
                disabled:cursor-not-allowed
                cursor-pointer
              "
            >

              {loading ? (
                <>
                  <LoaderCircle
                    size={22}
                    className="animate-spin"
                  />

                  Signing in...

                </>
              ) : (
                <>
                  Sign In

                  <ArrowRight
                    size={21}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </>
              )}

            </button>

          </form>

          {/* Divider */}

          <div className="flex items-center gap-4 my-7">

            <div className="h-px bg-slate-200 flex-1" />

            <span className="text-xs font-medium text-slate-400">

              OR

            </span>

            <div className="h-px bg-slate-200 flex-1" />

          </div>

          {/* OTP Login */}

          <button
            type="button"
            disabled
            title="OTP login will be available after authentication integration"
            className="w-full h-14 flex items-center justify-center gap-3 border border-slate-200 bg-slate-50 rounded-xl text-slate-500 font-semibold cursor-not-allowed"
          >

            <KeyRound size={21} />

            Sign in with OTP

            <span className="text-[10px] font-semibold bg-blue-50 text-blue-600 px-2 py-1 rounded-md">

              Coming soon

            </span>

          </button>

          {/* Create Account */}

          <div className="flex items-center justify-center flex-wrap gap-2 mt-7">

            <p className="text-sm text-slate-500">

              New to TeamDesk?

            </p>

            <button
              type="button"
              onClick={() => {
                setError("");

                navigate("/activate");
              }}
              className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
            >

              Create Account

              <ArrowUpRight size={16} />

            </button>

          </div>

          {/* Security Note */}

          <div className="mt-8 flex items-start gap-3 bg-slate-50 rounded-xl border border-slate-100 p-4">

            <ShieldCheck
              size={21}
              className="text-emerald-600 shrink-0 mt-0.5"
            />

            <div>

              <p className="text-sm font-semibold text-slate-700">

                Authorized access only

              </p>

              <p className="text-xs text-slate-500 mt-1 leading-5">

                Use your company-issued credentials
                to access your workspace.

              </p>

            </div>

          </div>

        </div>

        {/* Footer */}

        <footer className="text-center">

          <p className="text-xs text-slate-400 leading-5">

            Ã‚Â© {new Date().getFullYear()} VividNex
            Innovations Private Limited.

            <br />

            All rights reserved.

          </p>

        </footer>

      </section>

    </div>
  );
}

// Calendar icon for dashboard illustration

function CalendarDaysIcon({ size = 20 }) {
  return <CalendarCheck size={size} />;
}

export default Login;