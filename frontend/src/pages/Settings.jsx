import { useState } from "react";

import {

  Camera,

  ShieldCheck,

  UserRound,

  UserPlus,

  Trash2,

  LockKeyhole,

  Save,

  LoaderCircle,

  Mail,

  Clock3,

  CircleCheck,

} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import api from "../config/api";

import AccountSetup from "./AccountSetup";

// ========================================
// IMAGE RESIZE AND COMPRESSION
// ========================================

async function prepareImage(file) {

  const allowedTypes = [

    "image/png",

    "image/jpeg",

    "image/webp",

  ];

  if (!allowedTypes.includes(file.type)) {

    throw new Error(

      "Only JPG, PNG and WebP images are supported."

    );

  }

  if (file.size > 5 * 1024 * 1024) {

    throw new Error(

      "Image size must be less than 5 MB."

    );

  }

  const image = await createImageBitmap(file);

  try {

    const side = Math.min(

      image.width,

      image.height

    );

    const canvas = document.createElement(
      "canvas"
    );

    canvas.width = 240;

    canvas.height = 240;

    const context = canvas.getContext("2d");

    context.fillStyle = "#ffffff";

    context.fillRect(0, 0, 240, 240);

    context.drawImage(

      image,

      (image.width - side) / 2,

      (image.height - side) / 2,

      side,

      side,

      0,

      0,

      240,

      240

    );

    return canvas.toDataURL(

      "image/jpeg",

      0.8

    );

  } finally {

    image.close();

  }

}

// ========================================
// SETTINGS PAGE
// ========================================

function Settings() {

  const { user } = useAuth();

  const [tab, setTab] = useState("Profile");

  const [name, setName] = useState(

    user.name

  );

  const [photo, setPhoto] = useState(

    user.profileImage || ""

  );

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [done, setDone] = useState(false);

  const [show, setShow] = useState(false);

  // ======================================
  // ROLE INFORMATION
  // ======================================

  const roleNames = {

    admin: "Administrator",

    hr: "HR Manager",

    employee: "Employee",

  };

  const roleName =

    roleNames[user.role] || "User";

  const initials = user.name

    .trim()

    .split(/\s+/)

    .slice(0, 2)

    .map((word) => word[0])

    .join("")

    .toUpperCase();

  // ======================================
  // SETTINGS TABS
  // ======================================

  const tabs = [

    ["Profile", UserRound],

    ["Security", ShieldCheck],

  ];

  if (user.role === "admin") {

    tabs.push([

      "Invite Employee",

      UserPlus,

    ]);

  }

  // ======================================
  // INPUT STYLING
  // ======================================

  const fieldStyle = `
    block w-full mt-2
    px-4 py-3.5
    rounded-xl
    border border-slate-300
    text-base text-slate-900
    bg-slate-50
    outline-none
    focus:ring-2
    focus:ring-blue-500
    focus:border-blue-500
    transition
  `;

  // ======================================
  // SELECT PROFILE PHOTO
  // ======================================

  async function handlePhoto(event) {

    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    setBusy(true);

    setError("");

    try {

      const compressedImage =
        await prepareImage(file);

      setPhoto(compressedImage);

    } catch (error) {

      setError(

        error.message ||

        "Unable to process image."

      );

    } finally {

      setBusy(false);

    }

  }

  // ======================================
  // SAVE PROFILE OR CHANGE PASSWORD
  // ======================================

  async function handleSave(event) {

    event.preventDefault();

    if (busy) return;

    setBusy(true);

    setError("");

    try {

      // ==================================
      // UPDATE PROFILE
      // ==================================

      if (tab === "Profile") {

        const body = {

          name: name.trim(),

        };

        if (

          photo !== (user.profileImage || "")

        ) {

          body.profileImage = photo;

        }

        await api.patch(

          "/auth/profile",

          body

        );

        // Reload profile from database

        window.location.reload();

      } else {

        // ================================
        // CHANGE PASSWORD
        // ================================

        const {

          currentPassword,

          newPassword,

          confirm,

        } = Object.fromEntries(

          new FormData(event.currentTarget)

        );

        if (newPassword !== confirm) {

          throw new Error(

            "New password and confirm password do not match."

          );

        }

        if (currentPassword === newPassword) {

          throw new Error(

            "Please choose a different password."

          );

        }

        if (

          newPassword.trim().length < 12 ||

          new TextEncoder()
            .encode(newPassword).length > 72

        ) {

          throw new Error(

            "Use at least 12 characters and at most 72 bytes."

          );

        }

        await api.patch(

          "/auth/change-password",

          {

            currentPassword,

            newPassword,

          }

        );

        setDone(true);

        window.location.replace("/login");

      }

    } catch (error) {

      setError(

        error.response?.data?.message ||

        error.message ||

        "Unable to update settings."

      );

    } finally {

      setBusy(false);

    }

  }

  // ======================================
  // PASSWORD CHANGE SUCCESS
  // ======================================

  if (done) {

    return (

      <div className="min-h-96 grid place-items-center p-6">

        <div className="text-center">

          <CircleCheck
            size={55}
            className="text-emerald-600 mx-auto"
          />

          <h2 className="text-2xl font-bold mt-4">

            Password Changed Successfully

          </h2>

          <p className="text-slate-500 mt-2">

            Redirecting to login...

          </p>

        </div>

      </div>

    );

  }

  return (

    <section className="td-page">

      {/* Settings Header */}

      <div>

        <h1 className="td-title">

          Account Settings

        </h1>

        <p className="text-slate-500 mt-2">

          Manage your profile, security and
          account preferences.

        </p>

      </div>

      {/* Navigation Tabs */}

      <div className="td-row">

        {tabs.map(([label, Icon]) => (

          <button

            key={label}

            type="button"

            disabled={busy}

            aria-pressed={tab === label}

            className={`td-btn flex items-center gap-2 ${
              tab === label

                ? "primary"

                : ""

            }`}

            onClick={() => {

              setTab(label);

              setError("");

              setShow(false);

            }}

          >

            <Icon size={19} />

            {label}

          </button>

        ))}

      </div>

      {/* Employee Invitation Tab */}

      {tab === "Invite Employee" &&

      user.role === "admin" ? (

        <AccountSetup admin />

      ) : (

        <div className="grid gap-6 xl:grid-cols-[300px_1fr]">

          {/* Profile Summary */}

          <aside className="td-box text-center self-start">

            <div className="relative w-fit mx-auto mt-3">

              {photo ? (

                <img

                  src={photo}

                  alt="Profile preview"

                  className="w-28 h-28 mx-auto rounded-full object-cover border-4 border-blue-100"

                />

              ) : (

                <div className="w-28 h-28 mx-auto rounded-full bg-blue-100 text-blue-700 text-3xl font-bold grid place-items-center border-4 border-blue-50">

                  {initials}

                </div>

              )}

              <div className="absolute bottom-1 right-1 bg-emerald-500 w-6 h-6 rounded-full border-4 border-white" />

            </div>

            <h2 className="text-xl font-bold text-slate-900 mt-5">

              {user.name}

            </h2>

            <p className="text-slate-500 text-sm mt-2 break-all">

              {user.email}

            </p>

            <span className="inline-block mt-4 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">

              {roleName}

            </span>

            <div className="border-t border-slate-200 mt-6 pt-5 text-left space-y-5">

              {/* Account Status */}

              <div className="flex gap-3 items-start">

                <CircleCheck
                  size={21}
                  className="text-emerald-600 shrink-0"
                />

                <div>

                  <p className="text-sm text-slate-500">

                    Account Status

                  </p>

                  <p className="font-semibold text-emerald-700">

                    {user.isActive
                      ? "Active"
                      : "Inactive"}

                  </p>

                </div>

              </div>

              {/* Last Login */}

              <div className="flex gap-3 items-start">

                <Clock3
                  size={21}
                  className="text-blue-600 shrink-0"
                />

                <div>

                  <p className="text-sm text-slate-500">

                    Last Login

                  </p>

                  <p className="text-sm font-medium text-slate-800 mt-1">

                    {user.lastLogin

                      ? new Date(
                          user.lastLogin
                        ).toLocaleString(

                          "en-IN",

                          {

                            timeZone: "Asia/Kolkata",

                          }

                        )

                      : "—"}

                  </p>

                </div>

              </div>

              {/* Joining Platform */}

              <div className="flex gap-3 items-start">

                <ShieldCheck
                  size={21}
                  className="text-purple-600 shrink-0"
                />

                <div>

                  <p className="text-sm text-slate-500">

                    Workspace

                  </p>

                  <p className="font-semibold text-slate-800">

                    VividNex

                  </p>

                </div>

              </div>

            </div>

          </aside>

          {/* Settings Form */}

          <form

            key={tab}

            onSubmit={handleSave}

            className="td-box space-y-6"

          >

            {/* Profile Tab */}

            {tab === "Profile" ? (

              <>

                <div className="border-b border-slate-200 pb-5">

                  <h2 className="text-xl font-bold text-slate-900">

                    Personal Information

                  </h2>

                  <p className="text-slate-500 text-sm mt-2">

                    Update your display name and
                    account profile picture.

                  </p>

                </div>

                {/* Profile Picture */}

                <div>

                  <h3 className="font-semibold text-slate-800 mb-4">

                    Profile Picture

                  </h3>

                  <div className="td-row">

                    <label className="td-btn flex items-center gap-2 focus-within:ring-2 focus-within:ring-blue-600">

                      <Camera size={20} />

                      Choose Photo

                      <input

                        type="file"

                        accept="image/jpeg,image/png,image/webp"

                        className="sr-only"

                        disabled={busy}

                        onChange={handlePhoto}

                      />

                    </label>

                    <button

                      type="button"

                      disabled={busy || !photo}

                      className="td-btn flex items-center gap-2 text-red-600"

                      onClick={() => setPhoto("")}

                    >

                      <Trash2 size={18} />

                      Remove Photo

                    </button>

                  </div>

                  <p className="text-sm text-slate-500 mt-3">

                    JPG, PNG or WebP. Maximum 5 MB.
                    Photos are automatically cropped
                    to a square.

                  </p>

                </div>

                {/* Display Name */}

                <label className="block text-sm font-semibold text-slate-700">

                  Display Name

                  <input

                    className={fieldStyle}

                    required

                    minLength={2}

                    maxLength={100}

                    disabled={busy}

                    value={name}

                    onChange={(event) =>

                      setName(event.target.value)

                    }

                  />

                </label>

                {/* Email */}

                <label className="block text-sm font-semibold text-slate-700">

                  Work Email

                  <input

                    readOnly

                    value={user.email}

                    className={`${fieldStyle} cursor-not-allowed`}

                  />

                </label>

                {/* Account Role */}

                <label className="block text-sm font-semibold text-slate-700">

                  Account Role

                  <input

                    readOnly

                    value={roleName}

                    className={`${fieldStyle} cursor-not-allowed`}

                  />

                </label>

                {/* Information */}

                <div className="flex gap-3 bg-blue-50 border border-blue-100 rounded-xl p-4">

                  <Mail
                    size={21}
                    className="text-blue-600 shrink-0"
                  />

                  <p className="text-sm text-blue-800 leading-6">

                    Contact your HR administrator
                    to change your official email,
                    designation or employee record.

                  </p>

                </div>

              </>

            ) : (

              <>

                {/* Security Tab */}

                <div className="border-b border-slate-200 pb-5">

                  <div className="flex items-center gap-3">

                    <LockKeyhole
                      size={24}
                      className="text-blue-600"
                    />

                    <h2 className="text-xl font-bold">

                      Change Password

                    </h2>

                  </div>

                  <p className="text-sm text-slate-500 mt-3">

                    Enter your current password
                    to create a new password.

                  </p>

                </div>

                {/* Password Fields */}

                {[

                  [
                    "currentPassword",
                    "Current Password",
                  ],

                  [
                    "newPassword",
                    "New Password",
                  ],

                  [
                    "confirm",
                    "Confirm New Password",
                  ],

                ].map(([key, title]) => (

                  <label

                    key={key}

                    className="block text-sm font-semibold text-slate-700"

                  >

                    {title}

                    <input

                      name={key}

                      type={

                        show ? "text" : "password"

                      }

                      required

                      disabled={busy}

                      minLength={

                        key === "currentPassword"

                          ? 1

                          : 12

                      }

                      autoComplete={

                        key === "currentPassword"

                          ? "current-password"

                          : "new-password"

                      }

                      placeholder={`Enter ${title.toLowerCase()}`}

                      className={fieldStyle}

                    />

                  </label>

                ))}

                {/* Show Password */}

                <label className="flex items-center gap-3 cursor-pointer text-sm font-medium text-slate-700">

                  <input

                    type="checkbox"

                    className="w-4 h-4 accent-blue-600"

                    checked={show}

                    onChange={(event) =>

                      setShow(event.target.checked)

                    }

                  />

                  Show Passwords

                </label>

                {/* Password Guidelines */}

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">

                  <h3 className="font-semibold text-slate-800">

                    Password Requirements

                  </h3>

                  <ul className="mt-3 text-sm text-slate-600 space-y-2 list-disc pl-5">

                    <li>
                      At least 12 characters.
                    </li>

                    <li>
                      Maximum 72 bytes.
                    </li>

                    <li>
                      Must differ from current password.
                    </li>

                  </ul>

                </div>

                {/* Security Warning */}

                <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">

                  <p className="text-sm text-orange-800 leading-6">

                    All existing browser sessions
                    will be signed out after your
                    password changes.

                  </p>

                </div>

              </>

            )}

            {/* Error Message */}

            {error && (

              <div

                role="alert"

                className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm"

              >

                {error}

              </div>

            )}

            {/* Form Buttons */}

            <div className="td-row border-t border-slate-200 pt-5">

              <button

                type="submit"

                disabled={busy}

                className="td-btn primary flex items-center justify-center gap-2"

              >

                {busy ? (

                  <LoaderCircle

                    size={19}

                    className="animate-spin"

                  />

                ) : (

                  <Save size={19} />

                )}

                {busy

                  ? "Please wait..."

                  : tab === "Profile"

                    ? "Save Changes"

                    : "Change Password & Sign Out"}

              </button>

              {tab === "Profile" && (

                <button

                  type="button"

                  className="td-btn"

                  disabled={busy}

                  onClick={() => {

                    setName(user.name);

                    setPhoto(user.profileImage || "");

                    setError("");

                  }}

                >

                  Cancel

                </button>

              )}

            </div>

          </form>

        </div>

      )}

    </section>

  );

}

export default Settings;