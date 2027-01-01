import crypto from "crypto";
import { Booking } from "../Models/bookingModel.js";
import { Property } from "../Models/propertyModel.js";
import { invalidateResponseCache } from "../utils/responseCache.js";

const normalizeIsoDay = (str) => {
  if (!str) return null;
  const iso = String(str).trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  return iso;
};

const parseIsoDay = (str) => {
  const iso = normalizeIsoDay(str);
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
};

const getTodayIsoUtc = () => new Date().toISOString().slice(0, 10);

const calcNights = (fromDate, toDate) => {
  const start = parseIsoDay(fromDate);
  const end = parseIsoDay(toDate);
  if (!start || !end) return 0;
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
};

const hasDateOverlap = (existingBookings = [], fromDate, toDate) => {
  const start = parseIsoDay(fromDate);
  const end = parseIsoDay(toDate);
  if (!start || !end) return false;
  return existingBookings.some((b) => {
    const bStart = parseIsoDay(b.fromDate);
    const bEnd = parseIsoDay(b.toDate);
    if (!bStart || !bEnd) return false;
    return start < bEnd && end > bStart;
  });
};

const buildLinkPePayload = ({ amount, orderId, propertyName }) => {
  const upiId = (process.env.MERCHANT_UPI_ID || "homelyhub@upi").trim();
  const payeeName = (process.env.MERCHANT_NAME || "HomelyHub").trim();
  const cleanAmount = Number(amount).toFixed(2);
  const note = propertyName
    ? `HomelyHub ${propertyName.slice(0, 28)} ${orderId}`
    : `HomelyHub Booking ${orderId}`;

  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    cu: "INR",
    am: cleanAmount,
    tn: note,
  });

  const baseLinkPe = (
    process.env.LINKPE_BASE_URL || "https://ptprashanttripathi.github.io/linkpe/"
  ).trim();
  const upiUrl = `upi://pay?${params.toString()}`;
  const linkpeUrl = `${baseLinkPe}?${params.toString()}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Pay ₹${Number(amount).toLocaleString("en-IN")} for HomelyHub booking (${orderId}) via LinkPe UPI:\n${linkpeUrl}`
  )}`;

  return {
    upiId,
    payeeName,
    upiUrl,
    linkpeUrl,
    whatsappUrl,
  };
};

export const createOrder = async (req, res) => {
  try {
    const { propertyId, fromDate, toDate, guests } = req.body;

    const cleanFrom = normalizeIsoDay(fromDate);
    const cleanTo = normalizeIsoDay(toDate);
    if (!propertyId || !cleanFrom || !cleanTo) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide valid check-in and check-out dates (YYYY-MM-DD).",
      });
    }

    if (cleanFrom < getTodayIsoUtc()) {
      return res.status(400).json({
        status: "fail",
        message: "Check-in date cannot be in the past.",
      });
    }

    const nights = calcNights(cleanFrom, cleanTo);
    if (!Number.isFinite(nights) || nights < 1) {
      return res.status(400).json({
        status: "fail",
        message: "Check-out date must be after check-in date.",
      });
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        status: "fail",
        message: "Property not found.",
      });
    }

    const guestCount = Number(guests) || 1;
    if (guestCount < 1 || guestCount > Number(property.maximumGuest || 20)) {
      return res.status(400).json({
        status: "fail",
        message: `Guests must be between 1 and ${property.maximumGuest}.`,
      });
    }

    if (hasDateOverlap(property.currentBookings, cleanFrom, cleanTo)) {
      return res.status(409).json({
        status: "fail",
        message: "Selected dates overlap an existing booking. Please pick different dates.",
      });
    }

    // Authoritative server-side total price calculation (prevents client price tampering)
    const serverAmount = Number(property.price) * nights;
    const orderId = `order_${crypto.randomBytes(6).toString("hex")}`;
    const linkpe = buildLinkPePayload({
      amount: serverAmount,
      orderId,
      propertyName: property.propertyName,
    });

    res.status(200).json({
      status: "success",
      provider: "LinkPe UPI",
      orderId,
      amount: serverAmount,
      nights,
      currency: "INR",
      propertyId,
      fromDate: cleanFrom,
      toDate: cleanTo,
      guests: guestCount,
      ...linkpe,
    });
  } catch (error) {
    res.status(500).json({
      status: "fail",
      message: error.message || "Failed to create order.",
    });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { orderId, bookingDetails, forceStatus, utrNumber } = req.body;

    const cleanFrom = normalizeIsoDay(bookingDetails?.fromDate);
    const cleanTo = normalizeIsoDay(bookingDetails?.toDate);
    if (!bookingDetails?.propertyId || !cleanFrom || !cleanTo) {
      return res.status(400).json({
        status: "fail",
        message: "Valid booking details are missing.",
      });
    }

    if (cleanFrom < getTodayIsoUtc()) {
      return res.status(400).json({
        status: "fail",
        message: "Check-in date cannot be in the past.",
      });
    }

    if (forceStatus && forceStatus !== "success") {
      return res.status(400).json({
        status: "fail",
        message: "Payment verification failed.",
      });
    }

    const cleanUtr = String(utrNumber || "").trim();
    if (cleanUtr && !/^[a-zA-Z0-9]{6,22}$/.test(cleanUtr)) {
      return res.status(400).json({
        status: "fail",
        message: "Please enter a valid UPI reference / UTR number (6–22 alphanumeric characters).",
      });
    }

    const numberOfnights = calcNights(cleanFrom, cleanTo);
    if (!Number.isFinite(numberOfnights) || numberOfnights < 1) {
      return res.status(400).json({
        status: "fail",
        message: "Check-out date must be after check-in date.",
      });
    }

    const property = await Property.findById(bookingDetails.propertyId);
    if (!property) {
      return res.status(404).json({
        status: "fail",
        message: "Property not found.",
      });
    }

    const guestCount = Number(bookingDetails.guests) || 1;
    if (guestCount < 1 || guestCount > Number(property.maximumGuest || 20)) {
      return res.status(400).json({
        status: "fail",
        message: `Guests must be between 1 and ${property.maximumGuest}.`,
      });
    }

    if (hasDateOverlap(property.currentBookings, cleanFrom, cleanTo)) {
      return res.status(409).json({
        status: "fail",
        message: "These dates were just booked. Please select different dates.",
      });
    }

    const serverPrice = Number(property.price) * numberOfnights;
    const userId = req.user._id || req.user.id;
    const merchantUpi = (process.env.MERCHANT_UPI_ID || "homelyhub@upi").trim();

    const booking = await Booking.create({
      property: property._id,
      user: userId,
      price: serverPrice,
      fromDate: cleanFrom,
      toDate: cleanTo,
      guests: guestCount,
      numberOfnights,
      orderId: orderId || `order_${crypto.randomBytes(6).toString("hex")}`,
      paymentMethod: "LinkPe UPI",
      utrNumber: cleanUtr,
      upiId: merchantUpi,
      paymentStatus: cleanUtr ? "confirmed_utr" : "pending_verification",
      paid: true,
      propertySnapshot: {
        propertyName: property.propertyName,
        address: property.address,
        images: property.images,
        price: property.price,
      },
    });

    await Property.addBooking(property._id, {
      bookingId: booking._id,
      fromDate: booking.fromDate,
      toDate: booking.toDate,
      userId,
    });

    invalidateResponseCache(`detail:${property._id}`);
    invalidateResponseCache("host:");

    res.status(200).json({
      status: "success",
      message: "Booking confirmed!",
      booking,
    });
  } catch (error) {
    res.status(500).json({
      status: "fail",
      message: error.message || "Payment verification error.",
    });
  }
};

export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const bookings = await Booking.findByUser(userId);
    res.status(200).json({
      status: "success",
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      status: "fail",
      message: error.message || "Could not load bookings.",
    });
  }
};

export const getBookingDetails = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) {
      return res.status(404).json({
        status: "fail",
        message: "Booking not found.",
      });
    }
    const userId = String(req.user._id || req.user.id);
    if (String(booking.user) !== userId) {
      return res.status(403).json({
        status: "fail",
        message: "You do not have access to this booking.",
      });
    }
    res.status(200).json({
      status: "success",
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      status: "fail",
      message: error.message || "Could not fetch booking details.",
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId);
    if (!booking) {
      return res.status(404).json({
        status: "fail",
        message: "Booking not found.",
      });
    }

    const userId = String(req.user._id || req.user.id);
    if (String(booking.user) !== userId) {
      return res.status(403).json({
        status: "fail",
        message: "You can only cancel your own bookings.",
      });
    }

    const propertyId = booking.property?._id || booking.property;
    await Booking.deleteById(booking._id);
    if (propertyId) {
      await Property.removeBooking(propertyId, booking._id);
      invalidateResponseCache(`detail:${propertyId}`);
    }
    invalidateResponseCache("host:");

    res.status(200).json({
      status: "success",
      message: "Booking cancelled and dates freed.",
    });
  } catch (error) {
    res.status(500).json({
      status: "fail",
      message: error.message || "Could not cancel booking.",
    });
  }
};
