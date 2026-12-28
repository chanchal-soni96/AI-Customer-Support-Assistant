import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  tickets: [],
  loading: false,
  error: null,
};

const ticketSlice = createSlice({
  name: "tickets",
  initialState,
  reducers: {
    clearTickets: (state) => {
      state.tickets = [];
    },
  },
});

export const { clearTickets } = ticketSlice.actions;

export default ticketSlice.reducer;