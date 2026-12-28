import api from "./api";

const authService = {
  // Register new customer
  register: async (userData) => {
    const response = await api.post(
      "/api/v1/auth/register",
      userData
    );

    return response.data;
  },

  // Login user
  login: async (credentials) => {
    const response = await api.post(
      "/api/v1/auth/login",
      credentials
    );

    if (response.data.access_token) {
      localStorage.setItem(
        "access_token",
        response.data.access_token
      );
    }

    return response.data;
  },

  // Get currently authenticated user
  getCurrentUser: async () => {
    const response = await api.get("/api/v1/auth/me");
    return response.data;
  },

  // Logout user
  logout: () => {
    localStorage.removeItem("access_token");
  },
};

export default authService;