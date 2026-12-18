import { useState } from "react";

import {

  Link,

  useNavigate,

} from "react-router-dom";

import {

  Layers,

  Mail,

  ShieldCheck,

  UserPlus,

  LoaderCircle,

} from "lucide-react";

import toast from "react-hot-toast";

import api from "../config/api";

function AccountSetup({ admin = false }) {

  const navigate = useNavigate();

  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState("");

  const [success, setSuccess] = useState(false);

  // ======================================
  // SUBMIT FORM
  // ======================================

  async function handleSubmit(event) {

    event.preventDefault();

    if (busy) return;

    const data = Object.fromEntries(

      new FormData(event.currentTarget)

    );

    if (

      !admin &&

      data.password !== data.confirm

    ) {

      setSuccess(false);

      setMessage("Passwords do not match.");

      return;

    }

    setBusy(true);

    setMessage("");

    setSuccess(false);

    try {

      if (admin) {

        // Send employee invitation

        const response = await api.post(

          "/auth/invite",

          {

            employeeId:
              data.employeeId.trim().toUpperCase(),

          },

          {

            timeout: 45000,

          }

        );

        setSuccess(true);

        setMessage(response.data.message);

        toast.success("Invitation sent");

      } else {

        // Activate account

        await api.post(

          "/auth/activate",

          {

            email: data.email.trim().toLowerCase(),

            otp: data.otp,

            password: data.password,

          }

        );

        toast.success(
          "Account activated successfully!"
        );

        navigate("/login", {

          replace: true,

        });

      }

    } catch (error) {

      setSuccess(false);

      setMessage(

        error.response?.data?.message ||

        error.message ||

        "Something went wrong"

      );

    } finally {

      setBusy(false);

    }

  }

  // ======================================
  // INPUT DESIGN
  // ======================================

  const inputStyle = `
    block w-full mt-2
    rounded-xl border border-slate-300
    bg-slate-50
    px-4 py-3.5
    text-base text-slate-900
    outline-none
    focus:ring-2 focus:ring-blue-500
    focus:border-blue-500
    transition
  `;

  return (

    <section
      className={

        admin

          ? "p-4 md:p-7"

          : "min-h-dvh bg-[#f5f7fb] grid place-items-center p-4"

      }
    >

      <form

        onSubmit={handleSubmit}

        className="w-full max-w-xl bg-white p-5 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5"

      >

        {/* Branding */}

        <div className="flex items-center gap-3">

          <div className="w-12 h-12 rounded-2xl bg-blue-600 grid place-items-center text-white">

            <Layers size={27} />

          </div>

          <div>

            <h2 className="text-xl font-bold text-slate-900">

              TeamDesk

            </h2>

            <p className="text-sm text-slate-500">

              VividNex HR Management

            </p>

          </div>

        </div>

        {/* Header */}

        <div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">

            {admin

              ? "Invite Employee"

              : "Activate Your Account"}

          </h1>

          <p className="text-slate-500 mt-2 leading-6">

            {admin

              ? "Send an account activation code to an existing employee."

              : "Enter your registered email and verification code to create your employee account."}

          </p>

        </div>

        {/* Admin Invitation */}

        {admin ? (

          <>

            <label className="block font-medium text-slate-700">

              Employee ID

              <input

                name="employeeId"

                type="text"

                required

                placeholder="EMP001"

                maxLength={30}

                className={inputStyle}

              />

            </label>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">

              <div className="flex gap-3 items-start">

                <Mail
                  size={22}
                  className="text-blue-600 shrink-0"
                />

                <p className="text-sm text-blue-900 leading-6">

                  Verify the employee's email address
                  in the Employees section before sending.
                  You can resend the invitation after
                  60 seconds.

                </p>

              </div>

            </div>

          </>

        ) : (

          <>

            {/* Employee Email */}

            <label className="block font-medium text-slate-700">

              Work Email

              <input

                name="email"

                type="email"

                autoComplete="email"

                placeholder="Enter your registered email"

                required

                className={inputStyle}

              />

            </label>

            {/* OTP */}

            <label className="block font-medium text-slate-700">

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

                className={`${inputStyle} text-center tracking-[0.4em] font-bold`}

              />

            </label>

            <p className="text-sm text-slate-500">

              Your six-digit code is valid for 5 minutes.

            </p>

            {/* New Password */}

            <label className="block font-medium text-slate-700">

              Create Password

              <input

                name="password"

                type="password"

                minLength={12}

                required

                autoComplete="new-password"

                placeholder="Create a strong password"

                className={inputStyle}

              />

            </label>

            <p className="text-xs text-slate-500">

              Minimum 12 characters and maximum 72 bytes.

            </p>

            {/* Confirm Password */}

            <label className="block font-medium text-slate-700">

              Confirm Password

              <input

                name="confirm"

                type="password"

                minLength={12}

                required

                autoComplete="new-password"

                placeholder="Enter password again"

                className={inputStyle}

              />

            </label>

          </>

        )}

        {/* Error and Success Message */}

        {message && (

          <div

            role="status"

            className={`rounded-xl border p-4 text-sm break-words ${
              success

                ? "bg-emerald-50 border-emerald-200 text-emerald-700"

                : "bg-red-50 border-red-200 text-red-700"
            }`}

          >

            {message}

          </div>

        )}

        {/* Submit Button */}

        <button

          type="submit"

          disabled={busy}

          className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl py-4 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-blue-100"

        >

          {busy ? (

            <LoaderCircle
              size={21}
              className="animate-spin"
            />

          ) : admin ? (

            <UserPlus size={21} />

          ) : (

            <ShieldCheck size={21} />

          )}

          {busy

            ? "Please wait..."

            : admin

              ? "Send Invitation OTP"

              : "Verify & Activate Account"}

        </button>

        {/* Back to Login */}

        {!admin && (

          <div className="text-center">

            <Link

              className="text-blue-700 font-semibold hover:underline"

              to="/login"

            >

              ← Back to Login

            </Link>

            <p className="text-sm text-slate-500 mt-4">

              Didn't receive a code? Contact your
              administrator for a new invitation.

            </p>

          </div>

        )}

      </form>

    </section>

  );

}

export default AccountSetup;