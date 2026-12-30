import api from "./api";

const ticketService = {
  createTicket: async (ticketData) => {
    const response = await api.post("/api/v1/tickets/", ticketData);
    return response.data;
  },

  getMyTickets: async () => {
    const response = await api.get("/api/v1/tickets/my-tickets");
    return response.data;
  },

  getAssignedTickets: async () => {
    const response = await api.get("/api/v1/tickets/assigned-to-me");
    return response.data;
  },

  getAllTickets: async () => {
    const response = await api.get("/api/v1/tickets/");
    return response.data;
  },

  searchTickets: async ({
    search,
    status,
    priority,
    category,
    page = 1,
    page_size = 10,
  } = {}) => {
    const params = { page, page_size };

    if (search?.trim()) params.search = search.trim();
    if (status) params.status_filter = status;
    if (priority) params.priority = priority;
    if (category) params.category = category;

    const response = await api.get("/api/v1/tickets/search", { params });
    return response.data;
  },

  getTicketById: async (ticketId) => {
    const response = await api.get(`/api/v1/tickets/${ticketId}`);
    return response.data;
  },

  getMessages: async (ticketId) => {
    const response = await api.get(
      `/api/v1/tickets/${ticketId}/messages`
    );
    return response.data;
  },

  sendMessage: async (ticketId, body) => {
    const response = await api.post(
      `/api/v1/tickets/${ticketId}/messages`,
      { body }
    );
    return response.data;
  },

  generateAIResponse: async (ticketId) => {
    const response = await api.post(
      `/api/v1/tickets/${ticketId}/generate-ai-response`
    );
    return response.data;
  },

  updateTicket: async (ticketId, updateData) => {
    const response = await api.patch(
      `/api/v1/tickets/${ticketId}`,
      updateData
    );
    return response.data;
  },

  assignTicket: async (ticketId, agentId) => {
    const response = await api.patch(
      `/api/v1/tickets/${ticketId}/assign`,
      { agent_id: agentId }
    );
    return response.data;
  },

  deleteTicket: async (ticketId) => {
    await api.delete(`/api/v1/tickets/${ticketId}`);
  },

  getAvailableAgents: async () => {
  const response = await api.get("/api/v1/tickets/admin/agents");
  return response.data;
},

};



export default ticketService;