import {

  useEffect,

  useState,

} from "react";

import { Link } from "react-router-dom";

import {

  Layers,

  Eye,

  EyeOff,

  ShieldCheck,

  Mail,

  LockKeyhole,

  ArrowLeft,

  LoaderCircle,

  CircleCheck,

} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import api from "../config/api";

// ========================================
// PASSWORD AND ACTIVATION PAGE
// ========================================

function PasswordFlow({

  activation = false,

}) {

  const { user } = useAuth();

  const [email, setEmail] = useState("");

  const [step, setStep] = useState(

    activation ? "verify" : "email"

  );

  const [busy, setBusy] = useState(false);

  const [message, setMessage] =
    useState("");

  const [wait, setWait] = useState(0);

  const [show, setShow] = useState(false);

  const [error, setError] = useState(false);

  const cleanEmail =
    email.trim().toLowerCase();

  // ======================================
  // RESEND OTP COUNTDOWN
  // ======================================

  useEffect(() => {

    if (wait <= 0) return;

    const timer = setTimeout(() => {

      setWait(wait - 1);

    }, 1000);

    return () => clearTimeout(timer);

  }, [wait]);

  // ======================================
  // SEND PASSWORD RESET OTP
  // ======================================

  async function sendOTP() {

    if (busy || wait > 0) return;

    setBusy(true);

    setMessage("");

    setError(false);

    try {

      const response = await api.post(

        "/auth/forgot-password",

        {

          email: cleanEmail,

        }

      );

      setStep("verify");

      setWait(60);

      setMessage(response.data.message);

    } catch (error) {

      setError(true);

      setMessage(

        error.response?.data?.message ||

        "Unable to send request. Please try again."

      );

    } finally {

      setBusy(false);

    }

  }

  // ======================================
  // SUBMIT FORM
  // ======================================

  async function handleSubmit(event) {

    event.preventDefault();

    if (busy) return;

    // First screen

    if (step === "email") {

      return sendOTP();

    }

    const {

      otp,

      password,

      confirm,

    } = Object.fromEntries(

      new FormData(event.currentTarget)

    );

    // Check password match

    if (password !== confirm) {

      setError(true);

      setMessage("Passwords do not match.");

      return;

    }

    // Password length validation

    if (

      password.trim().length < 12 ||

      new TextEncoder()
        .encode(password).length > 72

    ) {

      setError(true);

      setMessage(

        "Use at least 12 characters and at most 72 bytes."

      );

      return;

    }

    setBusy(true);

    setMessage("");

    setError(false);

    try {

      // Select correct API

      const endpoint = activation

        ? "/auth/activate"

        : "/auth/reset-password";

      await api.post(

        endpoint,

        {

          email: cleanEmail,

          otp,

          password,

        }

      );

      setStep("done");

    } catch (error) {

      setError(true);

      setMessage(

        error.response?.data?.message ||

        "Unable to verify. Please try again."

      );

    } finally {

      setBusy(false);

    }

  }

  // ======================================
  // INPUT DESIGN
  // ======================================

  const fieldStyle = `
    block w-full
    mt-2 px-4 py-3.5
    rounded-xl
    border border-slate-300
    bg-slate-50
    text-base text-slate-900
    outline-none
    focus:ring-2
    focus:ring-blue-500
    focus:border-blue-500
    transition
  `;

  const linkStyle = `
    text-sm
    text-blue-700
    font-semibold
    hover:underline
    disabled:opacity-50
    disabled:cursor-not-allowed
    cursor-pointer
  `;

  // ======================================
  // BACK NAVIGATION
  // ======================================

  const backLink = user

    ? "/"

    : "/login";

  // ======================================
  // PAGE DESIGN
  // ======================================

  return (

    <main className="min-h-dvh bg-[#f5f7fb] grid place-items-center p-4 sm:p-6">

      <section className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/60 overflow-hidden">

        {/* Top Branding */}

        <div className="bg-linear-to-r from-slate-900 to-blue-700 p-6 sm:p-7 text-white">

          <div className="flex items-center gap-3">

            <div className="w-12 h-12 rounded-2xl bg-white/15 grid place-items-center">

              <Layers size={28} />

            </div>

            <div>

              <h2 className="text-xl font-bold">

                TeamDesk

              </h2>

              <p className="text-sm text-blue-100">

                VividNex HR Management

              </p>

            </div>

          </div>

        </div>

        {/* Main Content */}

        <div className="p-5 sm:p-8 space-y-5">

          {/* Page Icon */}

          <div className="flex justify-center">

            <div
              className={`w-16 h-16 rounded-2xl grid place-items-center ${
                step === "done"

                  ? "bg-emerald-50 text-emerald-600"

                  : "bg-blue-50 text-blue-600"
              }`}
            >

              {step === "done" ? (

                <CircleCheck size={34} />

              ) : activation ? (

                <ShieldCheck size={34} />

              ) : step === "email" ? (

                <Mail size={32} />

              ) : (

                <LockKeyhole size={32} />

              )}

            </div>

          </div>

          {/* Heading */}

          <div className="text-center">

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">

              {step === "done"

                ? activation

                  ? "Account Activated"

                  : "Password Updated"

                : activation

                  ? "Activate Your Account"

                  : step === "email"

                    ? "Forgot Password?"

                    : "Reset Password"}

            </h1>

            {step !== "done" && (

              <p className="text-sm text-slate-500 leading-6 mt-3">

                {activation

                  ? "Enter your registered email and invitation code to create your account."

                  : step === "email"

                    ? "Enter your registered email address to receive a verification code."

                    : "Enter the verification code and create your new password."}

              </p>

            )}

          </div>

          {/* Existing Admin Session */}

          {activation && user && (

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">

              <p className="text-sm text-blue-800 leading-6">

                Currently signed in as

                {" "}

                <strong>{user.name}</strong>.

                {" "}

                Your existing session will remain active.

                {" "}

                Use a private window to sign in
                as the new employee.

              </p>

            </div>

          )}

          {/* Success Screen */}

          {step === "done" ? (

            <div className="text-center space-y-5">

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">

                <p className="text-emerald-800 leading-6">

                  {activation

                    ? "Your employee account has been activated successfully. You can now sign in using your email and password."

                    : "Your password has been changed successfully. Previous browser sessions have been revoked."}

                </p>

              </div>

              <Link
                to={backLink}
                className="block bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl py-3.5 transition"
              >

                {user

                  ? "Return to Dashboard"

                  : "Continue to Login"}

              </Link>

            </div>

          ) : (

            <form

              onSubmit={handleSubmit}

              className="space-y-5"

            >

              {/* Email */}

              <label className="block text-sm font-semibold text-slate-700">

                Work Email

                <input

                  type="email"

                  autoComplete="email"

                  required

                  placeholder="Enter your email address"

                  className={fieldStyle}

                  value={email}

                  readOnly={

                    busy ||

                    (!activation && step === "verify")

                  }

                  onChange={(event) =>

                    setEmail(event.target.value)

                  }

                />

              </label>

              {/* Verification and Password Fields */}

              {step === "verify" && (

                <>

                  {/* OTP */}

                  <label className="block text-sm font-semibold text-slate-700">

                    Verification Code

                    <input

                      name="otp"

                      type="text"

                      inputMode="numeric"

                      autoComplete="one-time-code"

                      pattern="[0-9]{6}"

                      maxLength={6}

                      placeholder="000000"

                      required

                      className={`${fieldStyle} text-center tracking-[0.4em] font-bold`}

                    />

                  </label>

                  <p className="text-xs text-slate-500">

                    OTP valid for 5 minutes.
                    Maximum 5 attempts.

                  </p>

                  {/* New Password */}

                  <label className="block text-sm font-semibold text-slate-700">

                    New Password

                    <input

                      name="password"

                      type={show ? "text" : "password"}

                      autoComplete="new-password"

                      minLength={12}

                      placeholder="Create a strong password"

                      required

                      className={fieldStyle}

                    />

                  </label>

                  <p className="text-xs text-slate-500">

                    Minimum 12 characters.
                    Maximum 72 bytes.

                  </p>

                  {/* Confirm Password */}

                  <label className="block text-sm font-semibold text-slate-700">

                    Confirm Password

                    <input

                      name="confirm"

                      type={show ? "text" : "password"}

                      autoComplete="new-password"

                      minLength={12}

                      placeholder="Enter password again"

                      required

                      className={fieldStyle}

                    />

                  </label>

                  {/* Password Visibility */}

                  <button

                    type="button"

                    onClick={() =>
                      setShow(!show)
                    }

                    className={`${linkStyle} flex items-center gap-2`}

                  >

                    {show ? (

                      <EyeOff size={18} />

                    ) : (

                      <Eye size={18} />

                    )}

                    {show

                      ? "Hide Passwords"

                      : "Show Passwords"}

                  </button>

                </>

              )}

              {/* Feedback */}

              {message && (

                <div

                  role="status"

                  className={`rounded-xl p-4 text-sm border leading-6 ${
                    error

                      ? "bg-red-50 border-red-200 text-red-700"

                      : "bg-blue-50 border-blue-200 text-blue-800"
                  }`}

                >

                  {message}

                </div>

              )}

              {/* Submit Button */}

              <button

                type="submit"

                disabled={

                  busy ||

                  (step === "email" && wait > 0)

                }

                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md shadow-blue-100 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"

              >

                {busy && (

                  <LoaderCircle

                    size={20}

                    className="animate-spin"

                  />

                )}

                {busy

                  ? "Please wait..."

                  : activation

                    ? "Verify & Activate Account"

                    : step === "verify"

                      ? "Reset Password"

                      : wait > 0

                        ? `Wait ${wait}s`

                        : "Send OTP"}

              </button>

              {/* Resend OTP */}

              {!activation && step === "verify" && (

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <button

                    type="button"

                    className={linkStyle}

                    disabled={busy || wait > 0}

                    onClick={sendOTP}

                  >

                    {wait > 0

                      ? `Resend OTP in ${wait}s`

                      : "Resend OTP"}

                  </button>

                  <button

                    type="button"

                    className={linkStyle}

                    disabled={busy}

                    onClick={() => {

                      setStep("email");

                      setMessage("");

                      setError(false);

                      setShow(false);

                    }}

                  >

                    Change Email

                  </button>

                </div>

              )}

              {/* Activation Information */}

              {activation && (

                <p className="text-center text-sm text-slate-500">

                  Didn't receive your code?
                  Contact your administrator
                  for a new invitation.

                </p>

              )}

            </form>

          )}

          {/* Back Button */}

          {step !== "done" && (

            <Link

              className={`${linkStyle} flex items-center justify-center gap-2`}

              to={backLink}

            >

              <ArrowLeft size={17} />

              {user

                ? "Back to Dashboard"

                : "Back to Login"}

            </Link>

          )}

        </div>

      </section>

    </main>

  );

}

export default PasswordFlow;