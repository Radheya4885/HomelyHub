import { createSlice } from "@reduxjs/toolkit";

const bookingSlice = createSlice({
  name: "booking",
  initialState: {
    bookings: [],
    bookingDetails: null,
    loading: false,
    error: null,
  },
  reducers: {
    sendBookingRequest(state) {
      state.loading = true;
      state.error = null;
    },
    setBookings(state, action) {
      state.bookings = action.payload || [];
      state.loading = false;
    },
    setBookingDetails(state, action) {
      state.bookingDetails = action.payload;
      state.loading = false;
    },
    setError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
  },
});

export const { setBookings, setBookingDetails, sendBookingRequest, setError } =
  bookingSlice.actions;
export default bookingSlice;
