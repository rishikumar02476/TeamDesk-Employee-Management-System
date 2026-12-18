import {
  lazy,
  Suspense,
} from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

import {
  AuthProvider,
  useAuth,
} from "./context/AuthContext";

import MainLayout from "./layouts/MainLayout";

import ProtectedRoute from "./components/ProtectedRoute";

import {
  PageLoader,
  ErrorBoundary,
  RouteErrorBoundary,
  RouteManager,
  NetworkStatus,
} from "./components/AppUtilities";

// ========================================
// AUTHENTICATION PAGES
// ========================================

const Login = lazy(
  () => import("./pages/Login")
);

const PasswordFlow = lazy(
  () => import("./pages/PasswordFlow")
);

// ========================================
// DASHBOARDS
// ========================================

const ManagementDashboard = lazy(
  () => import("./pages/ManagementDashboard")
);

const EmployeeDashboard = lazy(
  () => import("./pages/EmployeeDashboard")
);

// ========================================
// APPLICATION PAGES
// ========================================

const Employees = lazy(
  () => import("./pages/Employees")
);

const EmployeeProfile = lazy(
  () => import("./pages/EmployeeProfile")
);

const Departments = lazy(
  () => import("./pages/Departments")
);

const Attendance = lazy(
  () => import("./pages/Attendance")
);

const Leave = lazy(
  () => import("./pages/Leave")
);

const Payroll = lazy(
  () => import("./pages/Payroll")
);

const Reports = lazy(
  () => import("./pages/Reports")
);

const Settings = lazy(
  () => import("./pages/Settings")
);

const NotFound = lazy(
  () => import("./pages/NotFound")
);

// ========================================
// SAFE LAZY PAGE
// ========================================

function LazyPage({ children }) {

  return (

    <RouteErrorBoundary>

      <Suspense fallback={<PageLoader />}>

        {children}

      </Suspense>

    </RouteErrorBoundary>

  );

}

// ========================================
// APPLICATION ROUTES
// ========================================

function SessionRoutes() {

  const { user } = useAuth();

  const role = user?.role?.trim().toLowerCase();

  const isAdmin = role === "admin";

  const isHR = role === "hr";

  const isEmployee = role === "employee";

  const isManagement = isAdmin || isHR;

  const isStaff = isManagement || isEmployee;

  // ======================================
  // ROLE BASED ACCESS
  // ======================================

  function allow(condition, component) {

    if (!condition) {

      return <Navigate to="/" replace />;

    }

    return (

      <LazyPage>

        {component}

      </LazyPage>

    );

  }

  // ======================================
  // ROLE BASED DASHBOARD
  // ======================================

  function getDashboard() {

    if (isEmployee) {

      return (

        <LazyPage>

          <EmployeeDashboard />

        </LazyPage>

      );

    }

    if (isManagement) {

      return (

        <LazyPage>

          <ManagementDashboard />

        </LazyPage>

      );

    }

    return (

      <div className="p-8 text-center">

        <h2 className="text-xl font-semibold">
          Access unavailable
        </h2>

        <p className="mt-2 text-slate-500">
          Please contact your administrator.
        </p>

      </div>

    );

  }

  return (

    <Routes
      key={
        user?._id ||
        user?.id ||
        user?.email ||
        "guest"
      }
    >

      {/* Login Page */}

      <Route
        path="/login"
        element={
          <LazyPage>
            <Login />
          </LazyPage>
        }
      />

      {/* Account Activation */}

      <Route
        path="/activate"
        element={
          <LazyPage>

            <PasswordFlow
              key="activation"
              activation={true}
            />

          </LazyPage>
        }
      />

      {/* Forgot Password */}

      <Route
        path="/forgot-password"
        element={allow(
          !user,
          <PasswordFlow key="reset" />
        )}
      />

      {/* Protected Application */}

      <Route
        path="/"
        element={

          <ProtectedRoute>

            <RouteErrorBoundary>

              <MainLayout />

            </RouteErrorBoundary>

          </ProtectedRoute>

        }
      >

        {/* Dashboard */}

        <Route
          index
          element={getDashboard()}
        />

        {/* Employees */}

        <Route
          path="employees"
          element={allow(
            isManagement,
            <Employees />
          )}
        />

        {/* Employee Profile */}

        <Route
          path="employees/:id"
          element={allow(
            isManagement,
            <EmployeeProfile />
          )}
        />

        {/* Departments */}

        <Route
          path="departments"
          element={allow(
            isManagement,
            <Departments />
          )}
        />

        {/* Attendance */}

        <Route
          path="attendance"
          element={allow(
            isStaff,
            <Attendance />
          )}
        />

        {/* Leave Management */}

        <Route
          path="leave"
          element={allow(
            isStaff,
            <Leave />
          )}
        />

        {/* Payroll */}

        <Route
          path="payroll"
          element={allow(
            isAdmin,
            <Payroll />
          )}
        />

        {/* Reports */}

        <Route
          path="reports"
          element={allow(
            isManagement,
            <Reports />
          )}
        />

        {/* Settings */}

        <Route
          path="settings"
          element={

            <LazyPage>

              <Settings />

            </LazyPage>

          }
        />

      </Route>

      {/* Professional 404 Page */}

      <Route
        path="*"
        element={

          <LazyPage>

            <NotFound />

          </LazyPage>

        }
      />

    </Routes>

  );

}

// ========================================
// MAIN APPLICATION
// ========================================

function App() {

  return (

    <ErrorBoundary>

      <BrowserRouter>

        <AuthProvider>

          {/* Dynamic Title and Scroll */}

          <RouteManager />

          {/* Network Notifications */}

          <NetworkStatus />

          {/* Toast Notifications */}

          <Toaster
            position="top-right"
            reverseOrder={false}
            gutter={12}
            toastOptions={{

              duration: 3000,

              style: {

                background: "#ffffff",

                color: "#0f172a",

                padding: "16px 20px",

                borderRadius: "14px",

                border: "1px solid #e2e8f0",

                fontSize: "15px",

                fontWeight: "500",

                boxShadow:
                  "0 8px 30px rgba(0,0,0,0.12)",

              },

              success: {

                iconTheme: {

                  primary: "#10b981",

                  secondary: "#ffffff",

                },

              },

              error: {

                duration: 4000,

                iconTheme: {

                  primary: "#ef4444",

                  secondary: "#ffffff",

                },

              },

            }}
          />

          {/* Application Routes */}

          <SessionRoutes />

        </AuthProvider>

      </BrowserRouter>

    </ErrorBoundary>

  );

}

export default App;