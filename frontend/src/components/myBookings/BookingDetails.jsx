import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Moon,
  Receipt,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import LoadingSpinner from "../LoadingSpinner";
import {
  cancelBooking,
  fetchBookingDetails,
} from "../../store/Booking/booking-action";
import { formatDMY } from "../../utils/formatDate";
import { invalidatePropertiesCache } from "../../store/Property/property-action";
import { invalidatePropertyDetailCache } from "../../store/PropertyDetails/propertyDetails-action";

const BookingDetails = () => {
  const { bookingId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.user);
  const { bookingDetails, loading, error } = useSelector(
    (state) => state.booking
  );
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (isAuthenticated && bookingId) {
      dispatch(fetchBookingDetails(bookingId)).catch(() => {});
    }
  }, [dispatch, isAuthenticated, bookingId]);

  if (!isAuthenticated) {
    return (
      <main className="hh-page hh-empty">
        <h3>Please log in</h3>
        <p>Sign in to view this reservation.</p>
        <Link to="/login" className="hh-btn-primary">
          Go to Login
        </Link>
      </main>
    );
  }

  if (loading || !bookingDetails) {
    if (error && !loading) {
      return (
        <main className="hh-page hh-empty">
          <h3>Booking not found</h3>
          <p>{error}</p>
          <Link to="/user/mybookings" className="hh-btn-primary">
            Back to bookings
          </Link>
        </main>
      );
    }
    return (
      <main className="hh-page">
        <LoadingSpinner />
      </main>
    );
  }

  const prop = bookingDetails.property || bookingDetails.propertySnapshot || {};
  const propertyId = bookingDetails.property?._id || bookingDetails.property;

  const handleCancel = async () => {
    if (
      !window.confirm(
        "Cancel this reservation? Your booked dates will be released immediately."
      )
    ) {
      return;
    }
    try {
      setCancelling(true);
      await dispatch(cancelBooking(bookingDetails._id));
      if (propertyId) invalidatePropertyDetailCache(propertyId);
      invalidatePropertiesCache();
      toast.success("Booking cancelled.");
      navigate("/user/mybookings");
    } catch (err) {
      toast.error(err.message || "Could not cancel booking.");
      setCancelling(false);
    }
  };

  return (
    <main className="hh-page hh-booking-detail-page">
      <Link to="/user/mybookings" className="hh-back-link">
        <ArrowLeft size={16} />
        Back to my bookings
      </Link>

      <div className="hh-booking-detail-card">
        <div className="hh-booking-detail-hero">
          <img
            src={
              prop.images?.[0]?.url ||
              "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80"
            }
            alt={prop.propertyName || "Booked stay"}
          />
          <span className="hh-booking-status floating">Confirmed</span>
        </div>

        <div className="hh-booking-detail-body">
          <div className="hh-booking-detail-head">
            <div>
              <h1>{prop.propertyName || "Stay Reservation"}</h1>
              <p className="hh-details-loc">
                <MapPin size={15} />
                {[
                  prop.address?.area,
                  prop.address?.city,
                  prop.address?.state,
                  prop.address?.pincode,
                ]
                  .filter(Boolean)
                  .join(", ") || "Address on file"}
              </p>
            </div>
            {propertyId && (
              <Link
                to={`/propertylist/${propertyId}`}
                className="hh-btn-ghost"
              >
                View property
              </Link>
            )}
          </div>

          <div className="hh-booking-stats-grid">
            <div className="hh-booking-stat">
              <Calendar size={18} />
              <div>
                <span>Dates</span>
                <strong>
                  {formatDMY(bookingDetails.fromDate)} →{" "}
                  {formatDMY(bookingDetails.toDate)}
                </strong>
              </div>
            </div>
            <div className="hh-booking-stat">
              <Moon size={18} />
              <div>
                <span>Duration</span>
                <strong>
                  {bookingDetails.numberOfnights} night
                  {bookingDetails.numberOfnights > 1 ? "s" : ""}
                </strong>
              </div>
            </div>
            <div className="hh-booking-stat">
              <Users size={18} />
              <div>
                <span>Guests</span>
                <strong>
                  {bookingDetails.guests} guest
                  {bookingDetails.guests > 1 ? "s" : ""}
                </strong>
              </div>
            </div>
            <div className="hh-booking-stat">
              <Receipt size={18} />
              <div>
                <span>Order ID</span>
                <strong>{bookingDetails.orderId || bookingDetails._id}</strong>
              </div>
            </div>
            <div className="hh-booking-stat">
              <Receipt size={18} />
              <div>
                <span>Payment</span>
                <strong>
                  {bookingDetails.paymentMethod || "LinkPe UPI"}
                  {bookingDetails.utrNumber
                    ? ` · UTR ${bookingDetails.utrNumber}`
                    : ""}
                </strong>
              </div>
            </div>
          </div>

          <div className="hh-booking-total-bar">
            <div>
              <span>Total paid</span>
              <strong>
                ₹{Number(bookingDetails.price).toLocaleString("en-IN")}
              </strong>
            </div>

            <button
              type="button"
              className="hh-cancel-booking-btn"
              disabled={cancelling}
              onClick={handleCancel}
            >
              <Trash2 size={16} />
              {cancelling ? "Cancelling..." : "Cancel booking"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default BookingDetails;
