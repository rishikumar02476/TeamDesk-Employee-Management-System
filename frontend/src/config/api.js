
import axios from "axios";

// ========================================
// AXIOS CONFIGURATION
// ========================================

const api = axios.create({

  baseURL:

    import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "http://localhost:5000/api"),

  timeout: 15000,

  withCredentials: true,

  headers: {

    Accept: "application/json",

    "X-TeamDesk": "web",

  },

});

// ========================================
// REFRESH REQUEST MANAGEMENT
// ========================================

let pendingRefresh = null;

// Coordinate authentication requests
// across supported browser tabs

function locked(callback) {

  if (navigator.locks) {

    return navigator.locks.request(

      "teamdesk-auth",

      callback

    );

  }

  return callback();

}

// ========================================
// AUTOMATIC TOKEN REFRESH
// ========================================

async function renewSession() {

  if (!pendingRefresh) {

    pendingRefresh = locked(

      () => api.post("/auth/refresh")

    ).finally(() => {

      pendingRefresh = null;

    });

  }

  return pendingRefresh;

}

// ========================================
// LOGIN AND LOGOUT REQUESTS
// ========================================

export function authPost(url, body) {

  return locked(

    () => api.post(url, body)

  );

}

// ========================================
// SESSION EXPIRED EVENT
// ========================================

function sessionExpired() {

  window.dispatchEvent(

    new Event("teamdesk:unauthorized")

  );

}

// ========================================
// RESPONSE INTERCEPTOR
// ========================================

api.interceptors.response.use(

  (response) => response,

  async (error) => {

    const config = error.config;

    const status = error.response?.status;

    const excludedRoutes = [

      "/auth/login",

      "/auth/register",

      "/auth/refresh",

      "/auth/logout",

    ];

    if (

      !config ||

      status !== 401 ||

      excludedRoutes.includes(config.url)

    ) {

      return Promise.reject(error);

    }

    // Retry original request only once

    if (!config._retry) {

      config._retry = true;

      try {

        await renewSession();

      } catch (refreshError) {

        if (

          refreshError.response?.status === 401 &&

          config.url !== "/auth/me"

        ) {

          sessionExpired();

        }

        return Promise.reject(refreshError);

      }

      // Repeat original API request

      return api(config);

    }

    if (config.url !== "/auth/me") {

      sessionExpired();

    }

    return Promise.reject(error);

  }

);

export default api;