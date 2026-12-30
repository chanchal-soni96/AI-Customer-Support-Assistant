import api from "./api";

const dashboardService = {
  getCustomerDashboard: async () => {
    const response = await api.get("/api/v1/dashboard/customer");
    return response.data;
  },

  getAgentDashboard: async () => {
    const response = await api.get("/api/v1/dashboard/agent");
    return response.data;
  },

  getAdminDashboard: async () => {
    const response = await api.get("/api/v1/dashboard/admin");
    return response.data;
  },

  getDashboardByRole: async (role) => {
    const normalizedRole = role?.toLowerCase();

    switch (normalizedRole) {
      case "customer":
        return dashboardService.getCustomerDashboard();

      case "agent":
        return dashboardService.getAgentDashboard();

      case "admin":
        return dashboardService.getAdminDashboard();

      default:
        throw new Error("Unsupported user role.");
    }
  },
};

export default dashboardService;