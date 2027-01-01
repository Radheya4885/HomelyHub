import React, { useEffect, useRef, useState } from "react";
import QRious from "qrious";
import {
  Copy,
  Check,
  ExternalLink,
  Share2,
  Smartphone,
  ShieldCheck,
} from "lucide-react";
import "../../css/Payment.css";
import {
  initiateCheckoutSession,
  verifyPayment,
} from "../../store/Payment/payment-action";
import {
  selectPaymentDetails,
  selectPaymentStatus,
  paymentActions,
} from "../../store/Payment/payment-slice";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

const Payment = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { propertyId } = useParams();
  const qrCanvasRef = useRef(null);

  const [showPaymentGateaway, setShowPaymentGateaway] = useState(false);
  const [utrNumber, setUtrNumber] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const {
    checkinDate,
    checkoutDate,
    totalPrice,
    propertyName,
    guests,
    nights,
  } = useSelector(selectPaymentDetails);

  const { loading, error, orderData } = useSelector(selectPaymentStatus);

  useEffect(() => {
    if (orderData && !showPaymentGateaway) {
      setShowPaymentGateaway(true);
    }
  }, [orderData, showPaymentGateaway]);

  useEffect(() => {
    if (showPaymentGateaway && orderData?.upiUrl && qrCanvasRef.current) {
      new QRious({
        element: qrCanvasRef.current,
        background: "#ffffff",
        foreground: "#1c1917",
        size: 196,
        level: "H",
        value: orderData.upiUrl,
      });
    }
  }, [showPaymentGateaway, orderData]);

  const handleBooking = async () => {
    const paymentData = {
      amount: totalPrice,
      propertyId,
      fromDate: checkinDate,
      toDate: checkoutDate,
      guests,
    };
    try {
      await dispatch(initiateCheckoutSession(paymentData));
    } catch (err) {
      toast.error(err.message || "Payment initiation failed");
    }
  };

  const handleCopy = async (text, setter, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      toast.success(`${label} copied`);
      setTimeout(() => setter(false), 2000);
    } catch {
      toast.error(`Could not copy ${label.toLowerCase()}`);
    }
  };

  const handleConfirmPayment = async () => {
    try {
      await dispatch(
        verifyPayment({
          orderId: orderData.orderId,
          utrNumber: utrNumber.trim(),
          upiId: orderData.upiId,
          bookingDetails: {
            propertyId,
            fromDate: checkinDate,
            toDate: checkoutDate,
            guests,
            price: totalPrice,
          },
          forceStatus: "success",
        })
      );

      toast.success("Booking Confirmed via LinkPe UPI!");
      dispatch(paymentActions.resetPayment());
      setTimeout(() => navigate("/user/mybookings"), 700);
    } catch (err) {
      toast.error(err.message || "Payment confirmation failed!");
    }
  };

  const handleCancelPayment = () => {
    dispatch(paymentActions.resetPayment());
    setShowPaymentGateaway(false);
    toast.error("Payment Cancelled");
    navigate(`/propertylist/${propertyId}`);
  };

  if (showPaymentGateaway && orderData) {
    const isDemoUpi = orderData.upiId === "homelyhub@upi";
    return (
      <div className="payment-gateway-overlay">
        <div className="payment-gateway-modal linkpe-modal">
          <div className="gateway-header">
            <div className="gateway-logo">
              <h2>HomelyHub × LinkPe</h2>
              <span>Zero-fee UPI Payment Link &amp; QR</span>
            </div>
            <div className="secure-badge">
              <ShieldCheck size={14} />
              <span>UPI Direct</span>
            </div>
          </div>

          <div className="gateway-content linkpe-content">
            <div className="linkpe-steps" aria-label="Payment steps">
              <span className="linkpe-step active">1. Pay via UPI</span>
              <span className="linkpe-step-sep" />
              <span className={`linkpe-step${utrNumber.trim() ? " active" : ""}`}>
                2. Add Ref (optional)
              </span>
              <span className="linkpe-step-sep" />
              <span className="linkpe-step">3. Done</span>
            </div>

            {isDemoUpi && (
              <div className="linkpe-demo-note">
                Demo mode: paying to placeholder <code>homelyhub@upi</code>. You
                can set your real UPI ID anytime in <code>backend/.env</code>.
              </div>
            )}

            <div className="linkpe-qr-section">
              <div className="linkpe-qr-frame">
                <canvas ref={qrCanvasRef} aria-label="LinkPe UPI QR Code" />
              </div>
              <p className="linkpe-scan-hint">
                Scan with <strong>GPay, PhonePe, Paytm, or BHIM</strong> to pay{" "}
                <strong>₹{Number(totalPrice).toLocaleString("en-IN")}</strong>
              </p>

              <div className="linkpe-upi-pill">
                <span>
                  Pay to: <strong>{orderData.upiId}</strong>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(orderData.upiId, setCopiedUpi, "UPI ID")
                  }
                  aria-label="Copy UPI ID"
                >
                  {copiedUpi ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </div>

            <div className="linkpe-quick-links">
              <a href={orderData.upiUrl} className="linkpe-pay-app-btn">
                <Smartphone size={16} />
                Pay with UPI App
              </a>
              <a
                href={orderData.linkpeUrl}
                target="_blank"
                rel="noreferrer"
                className="linkpe-ext-btn"
              >
                <ExternalLink size={15} />
                Open LinkPe
              </a>
              <button
                type="button"
                className="linkpe-ext-btn"
                onClick={() =>
                  handleCopy(orderData.linkpeUrl, setCopiedLink, "LinkPe link")
                }
              >
                {copiedLink ? <Check size={15} /> : <Copy size={15} />}
                {copiedLink ? "Copied" : "Copy Link"}
              </button>
              <a
                href={orderData.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="linkpe-ext-btn"
              >
                <Share2 size={15} />
                WhatsApp
              </a>
            </div>

            <div className="payment-summary linkpe-summary">
              <div className="summary-item">
                <span>Property:</span>
                <span>{propertyName}</span>
              </div>
              <div className="summary-item">
                <span>Order ID:</span>
                <span>
                  <strong>{orderData.orderId}</strong>
                </span>
              </div>
              <div className="summary-item">
                <span>Stay:</span>
                <span>
                  {checkinDate} → {checkoutDate} ({nights}N, {guests}G)
                </span>
              </div>
              <div className="summary-item total-amount">
                <span>
                  <strong>Total Amount:</strong>
                </span>
                <span>
                  <strong>₹{Number(totalPrice).toLocaleString("en-IN")}</strong>
                </span>
              </div>
            </div>

            <div className="linkpe-utr-box">
              <label htmlFor="linkpe-utr">
                UPI Transaction Ref / UTR <span>(optional)</span>
              </label>
              <input
                id="linkpe-utr"
                type="text"
                placeholder="Paste the 12-digit number from your UPI app"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                maxLength={22}
              />
              <small>
                After completing the transfer in your UPI app, add the reference
                number so it appears on your booking receipt.
              </small>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="gateway-actions">
              <button
                onClick={handleCancelPayment}
                className="cancel-btn"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmPayment}
                className="confirm-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Confirming...
                  </>
                ) : (
                  <>I&apos;ve Paid — Confirm Booking</>
                )}
              </button>
            </div>

            <div className="security-info">
              <p>
                Powered by{" "}
                <a
                  href="https://github.com/PtPrashantTripathi/linkpe"
                  target="_blank"
                  rel="noreferrer"
                >
                  LinkPe
                </a>{" "}
                · 0% gateway fee · Direct UPI transfer
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-container">
      <div className="payment-header">
        <h1>Complete Your Booking</h1>
        <p>{propertyName}</p>
      </div>

      <div className="payment-content">
        <div className="booking-summary-card">
          <h3>Booking Details</h3>
          <div className="detail-row">
            <span>Check-in:</span>
            <span>{checkinDate}</span>
          </div>
          <div className="detail-row">
            <span>Check-out:</span>
            <span>{checkoutDate}</span>
          </div>
          <div className="detail-row">
            <span>Guests:</span>
            <span>{guests}</span>
          </div>
          <div className="detail-row">
            <span>Nights:</span>
            <span>{nights}</span>
          </div>
          <div className="detail-row">
            <span>Payment Method:</span>
            <span>LinkPe UPI (0% fee)</span>
          </div>
          <div className="detail-row total-row">
            <strong>Total Amount:</strong>
            <strong>₹{Number(totalPrice).toLocaleString("en-IN")}</strong>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="payment-action">
          <button
            onClick={handleBooking}
            disabled={loading || !totalPrice}
            className="book-now-btn"
          >
            {loading
              ? "Generating LinkPe QR..."
              : `Pay ₹${Number(totalPrice).toLocaleString("en-IN")} via LinkPe UPI`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Payment;
