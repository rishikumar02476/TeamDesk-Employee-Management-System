import api, {

  authPost,

} from "../config/api";

export async function registerUser(userData) {

  const response = await api.post(

    "/auth/register",

    userData

  );

  return response.data;

}

export async function loginUser(credentials) {

  const response = await authPost(

    "/auth/login",

    credentials

  );

  return response.data;

}

export async function getCurrentUser() {

  const response = await api.get(

    "/auth/me"

  );

  return response.data;

}

export async function logoutUser() {

  const response = await authPost(

    "/auth/logout"

  );

  return response.data;

}

export async function checkServerHealth() {

  const response = await api.get(

    "/health"

  );

  return response.data;

}