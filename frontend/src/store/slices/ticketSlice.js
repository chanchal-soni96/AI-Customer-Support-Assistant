import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import ticketService from "../../services/ticketService";

const initialState = {
  tickets: [],
  selectedTicket: null,

  pagination: {
    total: 0,
    page: 1,
    page_size: 10,
    total_pages: 0,
  },

  messages: [],
  aiDraft: "",

  loading: false,
  detailsLoading: false,
  messagesLoading: false,
  messageSending: false,
  aiDraftLoading: false,
  actionLoading: false,

  error: null,
  detailsError: null,
  messagesError: null,
  aiDraftError: null,
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.detail || fallback;

// Fetch tickets
export const fetchTickets = createAsyncThunk(
  "tickets/fetchTickets",
  async (filters = {}, { rejectWithValue }) => {
    try {
      return await ticketService.searchTickets(filters);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch tickets")
      );
    }
  }
);

// Fetch one ticket
export const fetchTicketById = createAsyncThunk(
  "tickets/fetchTicketById",
  async (ticketId, { rejectWithValue }) => {
    try {
      return await ticketService.getTicketById(ticketId);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch ticket details")
      );
    }
  }
);

// Fetch conversation messages
export const fetchTicketMessages = createAsyncThunk(
  "tickets/fetchTicketMessages",
  async (ticketId, { rejectWithValue }) => {
    try {
      return await ticketService.getMessages(ticketId);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to load conversation")
      );
    }
  }
);

// Send a conversation message
export const sendTicketMessage = createAsyncThunk(
  "tickets/sendTicketMessage",
  async ({ ticketId, body }, { rejectWithValue }) => {
    try {
      return await ticketService.sendMessage(ticketId, body);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to send message")
      );
    }
  }
);

// Generate an AI response draft
export const generateAIResponse = createAsyncThunk(
  "tickets/generateAIResponse",
  async (ticketId, { rejectWithValue }) => {
    try {
      return await ticketService.generateAIResponse(ticketId);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to generate AI response")
      );
    }
  }
);

// Create ticket
export const createTicket = createAsyncThunk(
  "tickets/createTicket",
  async (ticketData, { rejectWithValue }) => {
    try {
      return await ticketService.createTicket(ticketData);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to create ticket")
      );
    }
  }
);

// Update ticket
export const updateTicket = createAsyncThunk(
  "tickets/updateTicket",
  async ({ ticketId, updateData }, { rejectWithValue }) => {
    try {
      return await ticketService.updateTicket(ticketId, updateData);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to update ticket")
      );
    }
  }
);

// Assign ticket
export const assignTicket = createAsyncThunk(
  "tickets/assignTicket",
  async ({ ticketId, agentId }, { rejectWithValue }) => {
    try {
      return await ticketService.assignTicket(ticketId, agentId);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to assign ticket")
      );
    }
  }
);

// Delete ticket
export const deleteTicket = createAsyncThunk(
  "tickets/deleteTicket",
  async (ticketId, { rejectWithValue }) => {
    try {
      await ticketService.deleteTicket(ticketId);
      return ticketId;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Failed to delete ticket")
      );
    }
  }
);

const ticketSlice = createSlice({
  name: "tickets",
  initialState,

  reducers: {
    clearTicketError: (state) => {
      state.error = null;
      state.detailsError = null;
    },

    clearSelectedTicket: (state) => {
      state.selectedTicket = null;
      state.detailsError = null;
      state.messages = [];
      state.messagesError = null;
      state.aiDraft = "";
      state.aiDraftError = null;
    },

    clearMessages: (state) => {
      state.messages = [];
      state.messagesError = null;
    },

    clearAIDraft: (state) => {
      state.aiDraft = "";
      state.aiDraftError = null;
    },

    resetTickets: () => initialState,
  },

  extraReducers: (builder) => {
    builder
      // Ticket list
      .addCase(fetchTickets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTickets.fulfilled, (state, action) => {
        state.loading = false;
        state.tickets = action.payload.items;
        state.pagination = {
          total: action.payload.total,
          page: action.payload.page,
          page_size: action.payload.page_size,
          total_pages: action.payload.total_pages,
        };
      })
      .addCase(fetchTickets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Ticket details
      .addCase(fetchTicketById.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = null;
        state.selectedTicket = null;
      })
      .addCase(fetchTicketById.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.selectedTicket = action.payload;
      })
      .addCase(fetchTicketById.rejected, (state, action) => {
        state.detailsLoading = false;
        state.detailsError = action.payload;
      })

      // Conversation history
      .addCase(fetchTicketMessages.pending, (state) => {
        state.messagesLoading = true;
        state.messagesError = null;
      })
      .addCase(fetchTicketMessages.fulfilled, (state, action) => {
        state.messagesLoading = false;
        state.messages = action.payload;
      })
      .addCase(fetchTicketMessages.rejected, (state, action) => {
        state.messagesLoading = false;
        state.messagesError = action.payload;
      })

      // Send message
      .addCase(sendTicketMessage.pending, (state) => {
        state.messageSending = true;
        state.messagesError = null;
      })
      .addCase(sendTicketMessage.fulfilled, (state, action) => {
        state.messageSending = false;
        state.messages.push(action.payload);
      })
      .addCase(sendTicketMessage.rejected, (state, action) => {
        state.messageSending = false;
        state.messagesError = action.payload;
      })

      // Generate AI response
      .addCase(generateAIResponse.pending, (state) => {
        state.aiDraftLoading = true;
        state.aiDraftError = null;
        state.aiDraft = "";
      })
      .addCase(generateAIResponse.fulfilled, (state, action) => {
        state.aiDraftLoading = false;

        // Backend router returns the generated draft in the "draft" field.
        state.aiDraft =
          typeof action.payload === "string"
            ? action.payload
            : action.payload?.draft || "";
      })
      .addCase(generateAIResponse.rejected, (state, action) => {
        state.aiDraftLoading = false;
        state.aiDraftError = action.payload;
      })

      // Create ticket
      .addCase(createTicket.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(createTicket.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.tickets = [action.payload, ...state.tickets];
        state.pagination.total += 1;
      })
      .addCase(createTicket.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      // Update ticket
      .addCase(updateTicket.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateTicket.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.tickets = state.tickets.map((ticket) =>
          ticket.id === action.payload.id ? action.payload : ticket
        );

        if (state.selectedTicket?.id === action.payload.id) {
          state.selectedTicket = action.payload;
        }
      })
      .addCase(updateTicket.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      // Assign ticket
      .addCase(assignTicket.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(assignTicket.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.tickets = state.tickets.map((ticket) =>
          ticket.id === action.payload.id ? action.payload : ticket
        );

        if (state.selectedTicket?.id === action.payload.id) {
          state.selectedTicket = action.payload;
        }
      })
      .addCase(assignTicket.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      // Delete ticket
      .addCase(deleteTicket.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteTicket.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.tickets = state.tickets.filter(
          (ticket) => ticket.id !== action.payload
        );

        if (state.selectedTicket?.id === action.payload) {
          state.selectedTicket = null;
        }

        state.pagination.total = Math.max(
          0,
          state.pagination.total - 1
        );
      })
      .addCase(deleteTicket.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearTicketError,
  clearSelectedTicket,
  clearMessages,
  clearAIDraft,
  resetTickets,
} = ticketSlice.actions;

export default ticketSlice.reducer;