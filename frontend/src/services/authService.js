import api, {

  authPost,

} from "../config/api";

// ========================================
// REGISTER USER
// ========================================

export async function registerUser(userData) {

  const response = await api.post(

    "/auth/register",

    userData

  );

  return response.data;

}

// ========================================
// LOGIN USER
// ========================================

export async function loginUser(credentials) {

  const response = await authPost(

    "/auth/login",

    credentials

  );

  return response.data;

}

// ========================================
// CURRENT USER PROFILE
// ========================================

export async function getCurrentUser() {

  const response = await api.get(

    "/auth/me"

  );

  return response.data;

}

// ========================================
// LOGOUT USER
// ========================================

export async function logoutUser() {

  const response = await authPost(

    "/auth/logout"

  );

  return response.data;

}

// ========================================
// SERVER HEALTH
// ========================================

export async function checkServerHealth() {

  const response = await api.get(

    "/health"

  );

  return response.data;

}