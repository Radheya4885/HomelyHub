import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import QRious from "qrious";
import {
  Copy,
  Check,
  ExternalLink,
  Share2,
  Smartphone,
  ShieldCheck,
  QrCode,
  Link2,
  ArrowLeft,
  CalendarDays,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  Lock,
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
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { invalidatePropertiesCache } from "../../store/Property/property-action";
import { invalidatePropertyDetailCache } from "../../store/PropertyDetails/propertyDetails-action";
import { formatDMY } from "../../utils/formatDate";

const PAYMENT_MODES = [
  {
    id: "qr",
    title: "Scan UPI QR Code",
    desc: "Fastest with GPay, PhonePe, Paytm, or BHIM",
    icon: QrCode,
    badge: "Recommended",
  },
  {
    id: "app",
    title: "Open UPI App Directly",
    desc: "Launches your default mobile UPI app",
    icon: Smartphone,
  },
  {
    id: "link",
    title: "Shareable LinkPe Link",
    desc: "Copy or share via WhatsApp to pay from any device",
    icon: Link2,
  },
];

const formatTimer = (secs) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const Payment = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { propertyId } = useParams();
  const qrCanvasRef = useRef(null);

  const [selectedMode, setSelectedMode] = useState("qr");
  const [showPaymentGateaway, setShowPaymentGateaway] = useState(false);
  const [utrNumber, setUtrNumber] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(300);

  const {
    checkinDate,
    checkoutDate,
    totalPrice,
    propertyName,
    address,
    guests,
    nights,
    name: guestName,
    phoneNumber: guestPhone,
  } = useSelector(selectPaymentDetails);

  const { loading, error, orderData } = useSelector(selectPaymentStatus);
  const { isAuthenticated } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(paymentActions.resetPayment());
    setShowPaymentGateaway(false);
  }, [dispatch, propertyId]);

  useEffect(() => {
    if (orderData && !showPaymentGateaway) {
      setShowPaymentGateaway(true);
      setSecondsLeft(300);
    }
  }, [orderData, showPaymentGateaway]);

  useEffect(() => {
    if (!showPaymentGateaway) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    document.body.style.overflow = "hidden";
    const onEsc = (e) => {
      if (e.key === "Escape") {
        dispatch(paymentActions.resetPayment());
        setShowPaymentGateaway(false);
      }
    };
    document.addEventListener("keydown", onEsc);
    return () => {
      clearInterval(timer);
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onEsc);
    };
  }, [showPaymentGateaway, dispatch]);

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

  const cleanUtr = utrNumber.trim();
  const utrValid = !cleanUtr || /^[a-zA-Z0-9]{6,22}$/.test(cleanUtr);
  const nightlyRate = nights > 0 ? Math.round(Number(totalPrice) / Number(nights)) : 0;

  const handleBooking = async () => {
    if (!isAuthenticated) {
      toast.error("Please log in to complete your booking.");
      navigate("/login");
      return;
    }
    try {
      await dispatch(
        initiateCheckoutSession({
          amount: totalPrice,
          propertyId,
          fromDate: checkinDate,
          toDate: checkoutDate,
          guests,
        })
      );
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
    if (!utrValid) {
      toast.error("Please enter a valid 6–22 character UTR / reference number.");
      return;
    }
    try {
      await dispatch(
        verifyPayment({
          orderId: orderData.orderId,
          utrNumber: cleanUtr,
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

      invalidatePropertiesCache();
      invalidatePropertyDetailCache(propertyId);
      toast.success("Booking confirmed via LinkPe UPI!");
      dispatch(paymentActions.resetPayment());
      setShowPaymentGateaway(false);
      navigate("/user/mybookings");
    } catch (err) {
      toast.error(err.message || "Payment confirmation failed!");
    }
  };

  const handleCancelPayment = () => {
    dispatch(paymentActions.resetPayment());
    setShowPaymentGateaway(false);
    toast.error("Payment cancelled");
  };

  if (!checkinDate || !checkoutDate || !totalPrice) {
    return (
      <div className="hh-checkout-page">
        <div className="payment-content" style={{ textAlign: "center", maxWidth: 480, margin: "40px auto" }}>
          <h2 style={{ marginBottom: 8 }}>No booking dates selected</h2>
          <p style={{ color: "var(--hh-muted)", marginBottom: 22 }}>
            Please pick your check-in and check-out dates on the listing page to
            proceed to LinkPe UPI checkout.
          </p>
          <Link to={`/propertylist/${propertyId}`} className="hh-btn-primary">
            Choose dates on listing
          </Link>
        </div>
      </div>
    );
  }

  const isDemoUpi = orderData?.upiId === "homelyhub@upi";

  return (
    <main className="hh-checkout-page">
      <Link to={`/propertylist/${propertyId}`} className="hh-back-link">
        <ArrowLeft size={16} />
        Back to listing
      </Link>

      <header className="hh-checkout-head">
        <h1>Confirm &amp; pay</h1>
        <span className="hh-checkout-secure-tag">
          <Lock size={14} />
          Direct 0%-fee LinkPe UPI
        </span>
      </header>

      <div className="hh-checkout-grid">
        {/* LEFT COLUMN */}
        <div className="hh-checkout-left">
          <section className="hh-checkout-card">
            <div className="hh-checkout-card-head">
              <h2>Your trip</h2>
              <Link to={`/propertylist/${propertyId}`} className="hh-edit-link">
                Edit dates
              </Link>
            </div>

            <div className="hh-trip-items">
              <div className="hh-trip-row">
                <CalendarDays size={18} />
                <div>
                  <strong>Dates</strong>
                  <span>
                    {formatDMY(checkinDate)} → {formatDMY(checkoutDate)} ({nights}{" "}
                    {nights === 1 ? "night" : "nights"})
                  </span>
                </div>
              </div>
              <div className="hh-trip-row">
                <Users size={18} />
                <div>
                  <strong>Guests</strong>
                  <span>
                    {guests} {guests === 1 ? "guest" : "guests"}
                  </span>
                </div>
              </div>
              {(guestName || guestPhone) && (
                <div className="hh-trip-row">
                  <CheckCircle2 size={18} />
                  <div>
                    <strong>Primary guest</strong>
                    <span>
                      {guestName}
                      {guestPhone ? ` · ${guestPhone}` : ""}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="hh-checkout-card">
            <h2>Choose how to pay</h2>
            <p className="hh-checkout-sub">
              All options transfer directly via UPI with zero gateway markup.
            </p>

            <div className="hh-mode-list">
              {PAYMENT_MODES.map(({ id, title, desc, icon: Icon, badge }) => (
                <button
                  key={id}
                  type="button"
                  className={`hh-mode-option${selectedMode === id ? " active" : ""}`}
                  onClick={() => setSelectedMode(id)}
                >
                  <span className="hh-mode-icon">
                    <Icon size={20} />
                  </span>
                  <span className="hh-mode-text">
                    <strong>
                      {title}
                      {badge && <span className="hh-mode-badge">{badge}</span>}
                    </strong>
                    <small>{desc}</small>
                  </span>
                  <span className={`hh-mode-radio${selectedMode === id ? " checked" : ""}`} />
                </button>
              ))}
            </div>

            {error && <div className="error-message">{error}</div>}

            <button
              type="button"
              onClick={handleBooking}
              disabled={loading}
              className="book-now-btn hh-pay-cta"
            >
              {loading
                ? "Generating LinkPe QR..."
                : `Pay ₹${Number(totalPrice).toLocaleString("en-IN")} via LinkPe UPI`}
            </button>

            <p className="pf-trust-note" style={{ marginTop: 12 }}>
              You&apos;ll review the QR code and confirm your booking on the next screen.
            </p>
          </section>
        </div>

        {/* RIGHT COLUMN: STICKY SUMMARY */}
        <aside className="hh-checkout-aside">
          <div className="hh-checkout-card hh-summary-sticky">
            <div className="hh-sum-prop">
              <span className="hh-sum-kicker">Your stay</span>
              <h3>{propertyName}</h3>
              {address?.city && (
                <p>
                  {[address.area, address.city, address.state]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              )}
            </div>

            <div className="hh-sum-breakdown">
              <h4>Price details</h4>
              <div className="detail-row">
                <span>
                  ₹{nightlyRate.toLocaleString("en-IN")} × {nights}{" "}
                  {nights === 1 ? "night" : "nights"}
                </span>
                <span>₹{Number(totalPrice).toLocaleString("en-IN")}</span>
              </div>
              <div className="detail-row">
                <span>UPI Gateway fee (LinkPe)</span>
                <span className="hh-fee-free">₹0 · FREE</span>
              </div>
              <div className="detail-row">
                <span>Taxes &amp; service</span>
                <span>Included</span>
              </div>
              <div className="detail-row total-row">
                <strong>Total (INR)</strong>
                <strong>₹{Number(totalPrice).toLocaleString("en-IN")}</strong>
              </div>
            </div>

            <ul className="hh-trust-list">
              <li>
                <ShieldCheck size={15} />
                Server-verified nightly total (no price tampering)
              </li>
              <li>
                <Clock size={15} />
                Instant date lock prevents double bookings
              </li>
              <li>
                <CheckCircle2 size={15} />
                Free date release if you cancel anytime
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* LINKPE UPI CHECKOUT MODAL (PORTALED TO BODY) */}
      {showPaymentGateaway &&
        orderData &&
        createPortal(
          <div className="payment-gateway-overlay">
            <div className="payment-gateway-modal linkpe-modal" role="dialog" aria-modal="true">
              <div className="gateway-header">
                <div className="gateway-logo">
                  <h2>HomelyHub &times; LinkPe</h2>
                  <span>Zero-fee direct UPI checkout</span>
                </div>
                <div className="secure-badge">
                  <Clock size={13} />
                  <span>{formatTimer(secondsLeft)}</span>
                </div>
              </div>

              <div className="gateway-content linkpe-content">
                <div className="linkpe-steps" aria-label="Payment steps">
                  <span className="linkpe-step active">1. Pay via UPI</span>
                  <span className="linkpe-step-sep" />
                  <span className={`linkpe-step${cleanUtr && utrValid ? " active" : ""}`}>
                    2. Add Ref (optional)
                  </span>
                  <span className="linkpe-step-sep" />
                  <span className="linkpe-step">3. Confirmed</span>
                </div>

                {isDemoUpi && (
                  <div className="linkpe-demo-note">
                    Demo mode: paying to placeholder <code>homelyhub@upi</code>. Set{" "}
                    <code>MERCHANT_UPI_ID</code> in environment variables for live transfers.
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
                      UPI ID: <strong>{orderData.upiId}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(orderData.upiId, setCopiedUpi, "UPI ID")}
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
                    rel="noopener noreferrer"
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
                    rel="noopener noreferrer"
                    className="linkpe-ext-btn"
                  >
                    <Share2 size={15} />
                    WhatsApp
                  </a>
                </div>

                <div className="payment-summary linkpe-summary">
                  <div className="summary-item">
                    <span>Order ID:</span>
                    <span>
                      <strong>{orderData.orderId}</strong>
                    </span>
                  </div>
                  <div className="summary-item">
                    <span>Stay:</span>
                    <span>
                      {formatDMY(checkinDate)} → {formatDMY(checkoutDate)} ({nights}N,{" "}
                      {guests}G)
                    </span>
                  </div>
                  <div className="summary-item total-amount">
                    <strong>Total Amount:</strong>
                    <strong>₹{Number(totalPrice).toLocaleString("en-IN")}</strong>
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
                  {cleanUtr && (
                    <small className={utrValid ? "hh-utr-ok" : "hh-utr-bad"}>
                      {utrValid ? (
                        <>
                          <CheckCircle2 size={13} /> Valid reference format — will attach to your receipt.
                        </>
                      ) : (
                        <>
                          <AlertCircle size={13} /> Use 6–22 letters or digits only.
                        </>
                      )}
                    </small>
                  )}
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
                    disabled={loading || !utrValid}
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
                      rel="noopener noreferrer"
                    >
                      LinkPe
                    </a>{" "}
                    · 0% fee · Direct UPI transfer
                  </p>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </main>
  );
};

export default Payment;
