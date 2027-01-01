import React, { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "../../css/Payment.css";
import { setPaymentDetails } from "../../store/Payment/payment-slice";
import { diffNights } from "../../utils/formatDate";
import StayCalendar from "./StayCalendar";

const PaymentForm = ({
  price,
  propertyName,
  address,
  maximumGuest,
  propertyId,
  currentBookings = [],
}) => {
  const [calculatedPrice, setCalulatedPrice] = useState(0);
  const [selectedNights, setSelectedNights] = useState(0);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.user);

  const form = useForm({
    defaultValues: {
      dateRange: ["", ""],
      guests: "1",
      name: user?.name || "",
      phoneNumber: user?.phoneNumber || "",
    },
    onSubmit: async ({ value }) => {
      if (!isAuthenticated) {
        toast.error("Please log in to book this stay.");
        navigate("/login");
        return;
      }

      const [checkinDate, checkoutDate] = value.dateRange || [];
      if (!checkinDate || !checkoutDate) {
        toast.error("Please select check-in and check-out dates.");
        return;
      }

      const nights = diffNights(checkinDate, checkoutDate);
      if (nights < 1) {
        toast.error("Check-out date must be after check-in date.");
        return;
      }

      const guestNum = Number(value.guests);
      if (!guestNum || guestNum < 1 || guestNum > Number(maximumGuest || 20)) {
        toast.error(`Please enter between 1 and ${maximumGuest} guests.`);
        return;
      }

      const cleanName = String(value.name || "").trim();
      const cleanPhone = String(value.phoneNumber || "").trim();
      if (!cleanName || cleanPhone.length < 7) {
        toast.error("Please enter your full name and a valid phone number.");
        return;
      }

      await dispatch(
        setPaymentDetails({
          checkinDate,
          checkoutDate,
          nights,
          totalPrice: Number(price) * nights,
          propertyName,
          address,
          guests: guestNum,
          name: cleanName,
          phoneNumber: cleanPhone,
        })
      );
      navigate(`/payment/${propertyId}`);
    },
  });

  return (
    <div className="form-container">
      <form
        className="payment-form"
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <div className="price-pernight">
          <strong>&#8377;{Number(price).toLocaleString("en-IN")}</strong>
          <span> / night</span>
        </div>

        <div className="payment-field">
          <form.Field name="dateRange">
            {(field) => (
              <div className="pf-group">
                <label className="payment-labels">
                  Check-in &amp; Check-out
                  <span className="pf-label-hint"> (dd/m/y)</span>
                </label>
                <StayCalendar
                  checkin={field.state.value?.[0] || ""}
                  checkout={field.state.value?.[1] || ""}
                  pricePerNight={price}
                  bookedRanges={currentBookings}
                  onChange={(range) => {
                    field.handleChange(range);
                    const [ci, co] = range;
                    if (ci && co) {
                      const nights = diffNights(ci, co);
                      setSelectedNights(nights > 0 ? nights : 0);
                      setCalulatedPrice(nights > 0 ? Number(price) * nights : 0);
                    } else {
                      setSelectedNights(0);
                      setCalulatedPrice(0);
                    }
                  }}
                />
              </div>
            )}
          </form.Field>

          <form.Field
            name="guests"
            validators={{
              onChange: ({ value }) => {
                const n = Number(value);
                return n > 0 && n <= Number(maximumGuest)
                  ? undefined
                  : `Guests must be 1 – ${maximumGuest}`;
              },
            }}
          >
            {(field) => (
              <div className="pf-group">
                <label className="payment-labels">
                  Number of guests
                  <span className="pf-label-hint"> (max {maximumGuest})</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max={maximumGuest}
                  className="no-of-guest"
                  placeholder={`1 – ${maximumGuest}`}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
                {field.state.meta.errors?.length > 0 && (
                  <p className="hh-field-error">
                    {field.state.meta.errors.join(", ")}
                  </p>
                )}
              </div>
            )}
          </form.Field>

          <div className="pf-row-2">
            <form.Field name="name">
              {(field) => (
                <div className="pf-group">
                  <label className="payment-labels">Your full name</label>
                  <input
                    type="text"
                    className="full-name"
                    placeholder="Full name"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>

            <form.Field name="phoneNumber">
              {(field) => (
                <div className="pf-group">
                  <label className="payment-labels">Phone number</label>
                  <input
                    type="tel"
                    className="phone-number"
                    placeholder="10-digit mobile"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                </div>
              )}
            </form.Field>
          </div>
        </div>

        {selectedNights > 0 && (
          <div className="hh-calc-preview">
            <span>
              &#8377;{Number(price).toLocaleString("en-IN")} &times;{" "}
              {selectedNights} {selectedNights === 1 ? "night" : "nights"}
            </span>
            <strong>&#8377;{calculatedPrice.toLocaleString("en-IN")}</strong>
          </div>
        )}

        <div className="book-place">
          {!isAuthenticated ? (
            <button type="button" onClick={() => navigate("/login")}>
              Log in to book
            </button>
          ) : (
            <button type="submit">
              {calculatedPrice > 0
                ? `Reserve · ₹${calculatedPrice.toLocaleString("en-IN")}`
                : "Select dates to book"}
            </button>
          )}
        </div>

        <p className="pf-trust-note">
          0% gateway fee · Pay directly via LinkPe UPI
        </p>
      </form>
    </div>
  );
};

export default PaymentForm;
