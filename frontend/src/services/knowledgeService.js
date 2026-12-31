import api from "./api";

const knowledgeService = {
  getDocuments: async () => {
    const response = await api.get("/api/v1/knowledge/");
    return response.data;
  },

  uploadDocument: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
      "/api/v1/knowledge/upload",
      formData
    );

    return response.data;
  },

  deleteDocument: async (documentId) => {
    await api.delete(`/api/v1/knowledge/${documentId}`);
  },
};

export default knowledgeService;