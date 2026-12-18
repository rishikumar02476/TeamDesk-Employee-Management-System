import {

  createContext,

  useState,

  useContext,

  useEffect,

} from "react";

import toast from "react-hot-toast";

import {

  Layers,

  LoaderCircle,

  RefreshCw,

} from "lucide-react";

import {

  loginUser,

  getCurrentUser,

  logoutUser,

} from "../services/authService";

// ========================================
// CREATE CONTEXT
// ========================================

const AuthContext = createContext(null);

// ========================================
// AUTH PROVIDER
// ========================================

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);

  const [phase, setPhase] =
    useState("checking");

  const [loading, setLoading] =
    useState(false);

  // ======================================
  // RESTORE SESSION
  // ======================================

  useEffect(() => {

    if (phase !== "checking") return;

    let active = true;

    async function restoreSession() {

      try {

        const result =
          await getCurrentUser();

        if (!active) return;

        if (!result.user?.email) {

          throw new Error(
            "Invalid user profile"
          );

        }

        setUser(result.user);

        setPhase("ready");

      } catch (error) {

        if (!active) return;

        const status =
          error.response?.status;

        setUser(null);

        if (status === 401 || status === 403) {

          setPhase("ready");

        } else {

          setPhase("offline");

        }

      }

    }

    restoreSession();

    return () => {

      active = false;

    };

  }, [phase]);

  // ======================================
  // HANDLE EXPIRED SESSION
  // ======================================

  useEffect(() => {

    function handleExpiredSession() {

      setUser(null);

      toast.error(

        "Session expired. Please login again.",

        {

          id: "session-expired",

        }

      );

    }

    window.addEventListener(

      "teamdesk:unauthorized",

      handleExpiredSession

    );

    return () => {

      window.removeEventListener(

        "teamdesk:unauthorized",

        handleExpiredSession

      );

    };

  }, []);

  // ======================================
  // LOGIN
  // ======================================

  async function login(

    email,

    password,

    rememberMe = false

  ) {

    setLoading(true);

    try {

      await loginUser({

        email: email.trim().toLowerCase(),

        password,

        rememberMe,

      });

      const result =
        await getCurrentUser();

      if (!result.user?.email) {

        throw new Error(
          "Invalid user profile"
        );

      }

      setUser(result.user);

      toast.success(

        `Welcome back, ${result.user.name}!`

      );

      return result.user;

    } finally {

      setLoading(false);

    }

  }

  // ======================================
  // LOGOUT
  // ======================================

  async function logout() {

    setUser(null);

    setPhase("leaving");

    try {

      await logoutUser();

      setPhase("ready");

      toast.success(
        "Logged out successfully"
      );

    } catch {

      setPhase("failed");

    }

  }

  // ======================================
  // SESSION LOADING SCREEN
  // ======================================

  if (phase !== "ready") {

    return (

      <main className="min-h-dvh grid place-content-center text-center gap-4 bg-[#f5f7fb] p-5">

        <div className="w-16 h-16 bg-blue-600 rounded-2xl grid place-items-center mx-auto shadow-lg shadow-blue-200">

          <Layers
            size={34}
            className="text-white"
          />

        </div>

        <h1 className="text-3xl font-bold text-slate-900">

          TeamDesk

        </h1>

        <p className="text-slate-500">

          HR Management Platform

        </p>

        {phase === "checking" && (

          <>

            <LoaderCircle
              size={30}
              className="animate-spin text-blue-600 mx-auto"
            />

            <p className="text-slate-600">

              Checking your session...

            </p>

          </>

        )}

        {phase === "leaving" && (

          <>

            <LoaderCircle
              size={30}
              className="animate-spin text-blue-600 mx-auto"
            />

            <p className="text-slate-600">

              Signing out...

            </p>

          </>

        )}

        {phase === "offline" && (

          <>

            <p className="text-red-600">

              Unable to connect to server.

            </p>

            <button

              type="button"

              onClick={() =>
                setPhase("checking")
              }

              className="flex items-center gap-2 mx-auto bg-blue-600 text-white px-5 py-3 rounded-xl cursor-pointer"

            >

              <RefreshCw size={18} />

              Retry

            </button>

          </>

        )}

        {phase === "failed" && (

          <>

            <p className="text-red-600">

              Logout failed. Your session
              may still be active.

            </p>

            <button

              type="button"

              onClick={logout}

              className="bg-red-600 text-white rounded-xl px-5 py-3 cursor-pointer"

            >

              Retry Logout

            </button>

          </>

        )}

      </main>

    );

  }

  // ======================================
  // CONTEXT VALUE
  // ======================================

  return (

    <AuthContext.Provider

      value={{

        user,

        loading,

        login,

        logout,

        isAuthenticated: Boolean(user),

      }}

    >

      {children}

    </AuthContext.Provider>

  );

}

// ========================================
// CUSTOM AUTH HOOK
// ========================================

export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {

    throw new Error(

      "useAuth must be used inside AuthProvider"

    );

  }

  return context;

}

export default AuthContext;