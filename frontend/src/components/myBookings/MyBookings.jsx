import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import ProgressSteps from "../ProgressSteps";
import LoadingSpinner from "../LoadingSpinner";
import { fetchUserBookings } from "../../store/Booking/booking-action";
import { formatDMY } from "../../utils/formatDate";

const MyBookings = () => {
  const dispatch = useDispatch();
  const { bookings, loading } = useSelector((state) => state.booking);
  const { isAuthenticated } = useSelector((state) => state.user);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchUserBookings());
    }
  }, [dispatch, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <main className="hh-page hh-empty">
        <span className="material-symbols-outlined">lock</span>
        <h3>Please log in</h3>
        <p>Sign in to view your confirmed bookings.</p>
        <Link to="/login" className="hh-btn-primary">
          Go to Login
        </Link>
      </main>
    );
  }

  return (
    <main className="hh-page">
      <ProgressSteps />

      {loading ? (
        <LoadingSpinner label="Loading your trips..." />
      ) : bookings.length === 0 ? (
        <div className="hh-empty">
          <span className="material-symbols-outlined">luggage</span>
          <h3>No bookings yet</h3>
          <p>When you book a stay, your trip details will appear here.</p>
          <Link to="/stays" className="hh-btn-primary">
            Explore stays
          </Link>
        </div>
      ) : (
        <div className="hh-bookings-list">
          {bookings.map((booking) => {
            const prop = booking.property || booking.propertySnapshot || {};
            return (
              <Link
                to={`/user/mybookings/${booking._id}`}
                className="hh-booking-card clickable"
                key={booking._id}
              >
                <img
                  src={
                    prop.images?.[0]?.url ||
                    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80"
                  }
                  alt={prop.propertyName || "Booked stay"}
                />
                <div className="hh-booking-info">
                  <div className="hh-booking-top">
                    <h3>{prop.propertyName || "Stay Reservation"}</h3>
                    <span className="hh-booking-status">Confirmed</span>
                  </div>
                  <p className="hh-card-location">
                    {prop.address?.city}
                    {prop.address?.state ? `, ${prop.address.state}` : ""}
                  </p>
                  <div className="hh-booking-meta">
                    <span>
                      <span className="material-symbols-outlined">
                        calendar_month
                      </span>
                      {formatDMY(booking.fromDate)} → {formatDMY(booking.toDate)}
                    </span>
                    <span>
                      <span className="material-symbols-outlined">nights_stay</span>
                      {booking.numberOfnights} night
                      {booking.numberOfnights > 1 ? "s" : ""}
                    </span>
                    <span>
                      <span className="material-symbols-outlined">group</span>
                      {booking.guests} guest{booking.guests > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="hh-booking-foot">
                    <p className="hh-booking-price">
                      Total paid:{" "}
                      <strong>
                        ₹{Number(booking.price).toLocaleString("en-IN")}
                      </strong>
                      {booking.orderId && (
                        <span className="hh-order-ref"> · {booking.orderId}</span>
                      )}
                    </p>
                    <span className="hh-booking-view-link">
                      View / Cancel →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default MyBookings;
