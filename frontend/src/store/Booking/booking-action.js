import { axiosInstance } from "../../utils/axios";
import {
  sendBookingRequest,
  setBookingDetails,
  setBookings,
  setError,
} from "./booking-slice";

export const fetchUserBookings = () => async (dispatch) => {
  try {
    dispatch(sendBookingRequest());
    const { data } = await axiosInstance.get("/v1/rent/user/booking");
    dispatch(setBookings(data.data));
  } catch (error) {
    dispatch(
      setError(
        error.response?.data?.message || error.message || "Could not load bookings"
      )
    );
  }
};

export const fetchBookingDetails = (bookingId) => async (dispatch) => {
  try {
    dispatch(sendBookingRequest());
    const { data } = await axiosInstance.get(`/v1/rent/user/booking/${bookingId}`);
    dispatch(setBookingDetails(data.data));
    return data.data;
  } catch (error) {
    const msg =
      error.response?.data?.message || error.message || "Booking not found";
    dispatch(setError(msg));
    throw new Error(msg);
  }
};

export const cancelBooking = (bookingId) => async (dispatch, getState) => {
  try {
    await axiosInstance.delete(`/v1/rent/user/booking/${bookingId}`);
    const current = getState().booking.bookings || [];
    dispatch(setBookings(current.filter((b) => String(b._id) !== String(bookingId))));
    dispatch(setBookingDetails(null));
  } catch (error) {
    throw new Error(
      error.response?.data?.message || error.message || "Could not cancel booking"
    );
  }
};
