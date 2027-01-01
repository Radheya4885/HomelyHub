import { Property } from "../Models/propertyModel.js";
import { Booking } from "../Models/bookingModel.js";
import { Review } from "../Models/reviewModel.js";
import {
  getCachedEntry,
  invalidateResponseCache,
  sendCachedJson,
  setCachedEntry,
} from "../utils/responseCache.js";

const toDayString = (d = new Date()) => d.toISOString().slice(0, 10);

const daysBetween = (a, b) => {
  const ta = new Date(a).getTime();
  const tb = new Date(b).getTime();
  if (!Number.isFinite(ta) || !Number.isFinite(tb)) return 0;
  return Math.round((tb - ta) / (1000 * 60 * 60 * 24));
};

const classifyStayStage = (booking, today) => {
  if (booking.checkinStatus === "checked_out") return "completed";
  if (booking.checkinStatus === "checked_in") {
    return booking.toDate === today ? "checking_out_today" : "in_house";
  }
  if (booking.fromDate === today) return "checking_in_today";
  if (booking.toDate === today) return "checking_out_today";
  if (booking.fromDate < today && booking.toDate > today) return "in_house";
  if (booking.toDate < today) return "completed";
  return "upcoming";
};

const buildPricingSuggestion = (property, allProperties, ratingInfo, bookingsCount) => {
  const city = String(property.address?.city || "").toLowerCase();
  const peers = allProperties.filter(
    (p) =>
      String(p._id) !== String(property._id) &&
      (String(p.address?.city || "").toLowerCase() === city ||
        p.propertyType === property.propertyType)
  );

  const cityPeers = peers.filter(
    (p) => String(p.address?.city || "").toLowerCase() === city
  );
  const compSet = cityPeers.length >= 2 ? cityPeers : peers;
  const avgMarketPrice =
    compSet.length > 0
      ? compSet.reduce((sum, p) => sum + Number(p.price || 0), 0) / compSet.length
      : Number(property.price || 3000);

  let multiplier = 1.0;
  const reasons = [];

  if (ratingInfo.averageRating >= 4.7 && ratingInfo.reviewCount >= 2) {
    multiplier += 0.08;
    reasons.push("top-rated stay (+8%)");
  }
  if (bookingsCount >= 2) {
    multiplier += 0.07;
    reasons.push("strong booking demand (+7%)");
  }
  if (Number(property.price) > avgMarketPrice * 1.25 && bookingsCount === 0) {
    multiplier -= 0.06;
    reasons.push("above area average with low bookings");
  }

  const rawSuggested = Math.round((avgMarketPrice * multiplier) / 100) * 100;
  const currentPrice = Number(property.price) || 0;
  const suggestedPrice = Math.max(1500, rawSuggested);
  const deltaPercent =
    currentPrice > 0
      ? Math.round(((suggestedPrice - currentPrice) / currentPrice) * 100)
      : 0;

  let action = "optimal";
  let reason = "Competitively priced for your area";
  if (deltaPercent >= 5) {
    action = "increase";
    reason =
      reasons.length > 0
        ? `Underpriced vs ₹${Math.round(avgMarketPrice).toLocaleString("en-IN")} avg · ${reasons.join(", ")}`
        : `${Math.abs(deltaPercent)}% below nearby average (₹${Math.round(avgMarketPrice).toLocaleString("en-IN")})`;
  } else if (deltaPercent <= -5) {
    action = "decrease";
    reason =
      reasons.length > 0
        ? `${reasons.join(", ")} · area avg ₹${Math.round(avgMarketPrice).toLocaleString("en-IN")}`
        : `${Math.abs(deltaPercent)}% above nearby average — lowering may boost bookings`;
  }

  return {
    currentPrice,
    avgMarketPrice: Math.round(avgMarketPrice),
    suggestedPrice,
    deltaPercent,
    action,
    reason,
  };
};

// Build ML-ready per-guest behavioral features for future churn prediction model
const buildGuestFeatureVectors = async (incomingBookings, myPropertyIds) => {
  const hostReviews = await Review.findByPropertyIds(myPropertyIds);

  const guestMap = new Map();

  for (const b of incomingBookings) {
    const gid = String(b.guest?._id || b.user || "unknown");
    if (!guestMap.has(gid)) {
      guestMap.set(gid, {
        guest_id: gid,
        guest_name: b.guest?.name || "Guest",
        guest_email: b.guest?.email || "",
        total_bookings: 0,
        total_nights: 0,
        total_spend_inr: 0,
        lead_time_sum: 0,
        verified_payments: 0,
        last_booking_date: null,
        reviews_written: 0,
        rating_sum: 0,
      });
    }
    const g = guestMap.get(gid);
    g.total_bookings += 1;
    g.total_nights += Number(b.numberOfnights) || 1;
    g.total_spend_inr += Number(b.price) || 0;
    const lead = Math.max(
      0,
      daysBetween(b.createdAt || new Date().toISOString(), b.fromDate)
    );
    g.lead_time_sum += Number.isFinite(lead) ? lead : 0;
    if (b.paymentStatus === "verified_by_host") g.verified_payments += 1;
    const createdIso = b.createdAt || b.fromDate;
    if (!g.last_booking_date || new Date(createdIso) > new Date(g.last_booking_date)) {
      g.last_booking_date = createdIso;
    }
  }

  for (const r of hostReviews) {
    const gid = String(r.user || "");
    if (!guestMap.has(gid)) continue;
    const g = guestMap.get(gid);
    g.reviews_written += 1;
    g.rating_sum += Number(r.rating) || 0;
  }

  const now = new Date();
  return [...guestMap.values()].map((g) => {
    const avg_lead_time_days =
      g.total_bookings > 0 ? Math.round(g.lead_time_sum / g.total_bookings) : 0;
    const avg_stay_nights =
      g.total_bookings > 0
        ? Number((g.total_nights / g.total_bookings).toFixed(1))
        : 0;
    const days_since_last_booking = g.last_booking_date
      ? Math.max(0, daysBetween(g.last_booking_date, now))
      : 0;
    const avg_rating_given =
      g.reviews_written > 0
        ? Number((g.rating_sum / g.reviews_written).toFixed(1))
        : null;
    const is_repeat_guest = g.total_bookings > 1;

    // Heuristic baseline label until real trained ML model replaces it
    let churn_risk = "low";
    if (!is_repeat_guest && days_since_last_booking > 60) churn_risk = "high";
    else if (
      (avg_rating_given !== null && avg_rating_given <= 3) ||
      days_since_last_booking > 30
    ) {
      churn_risk = "medium";
    }

    return {
      guest_id: g.guest_id,
      guest_name: g.guest_name,
      guest_email: g.guest_email,
      total_bookings: g.total_bookings,
      total_nights: g.total_nights,
      total_spend_inr: g.total_spend_inr,
      avg_lead_time_days,
      avg_stay_nights,
      days_since_last_booking,
      reviews_written: g.reviews_written,
      avg_rating_given,
      verified_payments: g.verified_payments,
      is_repeat_guest,
      churn_risk,
    };
  });
};

const loadHostContext = async (hostId) => {
  const [allProperties, ratingMap] = await Promise.all([
    Property.find(),
    Review.getSummaryMap(),
  ]);

  const myListings = allProperties
    .map((p) => (typeof p.toObject === "function" ? p.toObject() : { ...p }))
    .filter((p) => String(p.userId) === hostId);

  const myPropertyIds = myListings.map((p) => String(p._id));
  const rawBookings = await Booking.findByPropertyIds(myPropertyIds);

  return { allProperties, ratingMap, myListings, myPropertyIds, rawBookings };
};

export const getHostDashboard = async (req, res) => {
  try {
    const hostId = String(req.user._id || req.user.id);
    const cacheKey = `host:${hostId}:dashboard`;
    const cached = getCachedEntry(cacheKey);
    if (cached) {
      return sendCachedJson(req, res, cached, "private, max-age=10");
    }

    const { allProperties, ratingMap, myListings, myPropertyIds, rawBookings } =
      await loadHostContext(hostId);

    const today = toDayString();
    const bookingsByProperty = {};
    const revenueByType = { House: 0, Flat: 0, "Guest House": 0, Hotel: 0 };
    const monthlyMap = new Map();

    const opsSummary = {
      checking_in_today: 0,
      in_house: 0,
      checking_out_today: 0,
      upcoming: 0,
      completed: 0,
    };

    let totalRevenue = 0;
    let verifiedRevenue = 0;
    let pendingUpiCount = 0;
    let totalNights = 0;
    let leadTimeSum = 0;

    const incomingBookings = rawBookings.map((b) => {
      const pid = String(b.property?._id || b.property);
      const propObj = b.property || {};
      const stage = classifyStayStage(b, today);
      if (opsSummary[stage] !== undefined) opsSummary[stage] += 1;

      bookingsByProperty[pid] = (bookingsByProperty[pid] || 0) + 1;
      const amt = Number(b.price) || 0;
      totalRevenue += amt;
      totalNights += Number(b.numberOfnights) || 1;
      const lead = Math.max(
        0,
        daysBetween(b.createdAt || new Date().toISOString(), b.fromDate)
      );
      leadTimeSum += Number.isFinite(lead) ? lead : 0;

      if (b.paymentStatus === "verified_by_host") verifiedRevenue += amt;
      else pendingUpiCount += 1;

      const pType = propObj.propertyType || "House";
      revenueByType[pType] = (revenueByType[pType] || 0) + amt;

      const monthKey = String(b.fromDate || b.createdAt || today).slice(0, 7);
      const mEntry = monthlyMap.get(monthKey) || { month: monthKey, revenue: 0, bookings: 0 };
      mEntry.revenue += amt;
      mEntry.bookings += 1;
      monthlyMap.set(monthKey, mEntry);

      return {
        ...b,
        stayStage: stage,
        checkinStatus: b.checkinStatus || "expected",
        checkInTime: propObj.checkInTime || "14:00",
        checkOutTime: propObj.checkOutTime || "11:00",
      };
    });

    const monthlySeries = [...monthlyMap.values()].sort((a, b) =>
      a.month.localeCompare(b.month)
    );

    let ratingWeightedSum = 0;
    let totalReviews = 0;

    const listingsWithInsights = myListings.map((prop) => {
      const pid = String(prop._id);
      const rInfo = ratingMap[pid] || { averageRating: 0, reviewCount: 0 };
      const bookingsCount = bookingsByProperty[pid] || 0;
      ratingWeightedSum += rInfo.averageRating * rInfo.reviewCount;
      totalReviews += rInfo.reviewCount;

      return {
        _id: prop._id,
        propertyName: prop.propertyName,
        propertyType: prop.propertyType,
        roomType: prop.roomType,
        city: prop.address?.city || "",
        state: prop.address?.state || "",
        checkInTime: prop.checkInTime || "14:00",
        checkOutTime: prop.checkOutTime || "11:00",
        price: Number(prop.price) || 0,
        maximumGuest: Number(prop.maximumGuest) || 1,
        image: prop.images?.[0]?.url || "",
        bookingsCount,
        averageRating: rInfo.averageRating,
        reviewCount: rInfo.reviewCount,
        pricing: buildPricingSuggestion(prop, allProperties, rInfo, bookingsCount),
      };
    });

    const guestFeatures = await buildGuestFeatureVectors(rawBookings, myPropertyIds);
    const repeatGuests = guestFeatures.filter((g) => g.is_repeat_guest).length;
    const repeatGuestRate =
      guestFeatures.length > 0
        ? Math.round((repeatGuests / guestFeatures.length) * 100)
        : 0;

    const averageRating =
      totalReviews > 0 ? Number((ratingWeightedSum / totalReviews).toFixed(1)) : 0;

    const payload = {
      status: "success",
      kpis: {
        activeListings: myListings.length,
        totalBookings: incomingBookings.length,
        totalRevenue,
        verifiedRevenue,
        pendingUpiCount,
        averageRating,
        totalReviews,
        uniqueGuests: guestFeatures.length,
        repeatGuestRate,
        avgStayNights:
          incomingBookings.length > 0
            ? Number((totalNights / incomingBookings.length).toFixed(1))
            : 0,
        avgLeadTimeDays:
          incomingBookings.length > 0
            ? Math.round(leadTimeSum / incomingBookings.length)
            : 0,
      },
      opsSummary,
      revenueByType,
      monthlySeries,
      incomingBookings,
      listings: listingsWithInsights,
      guestFeatures,
    };

    const entry = setCachedEntry(cacheKey, payload);
    return sendCachedJson(req, res, entry, "private, max-age=10");
  } catch (error) {
    res.status(500).json({
      status: "fail",
      message: error.message || "Could not load host dashboard.",
    });
  }
};

export const exportChurnCsv = async (req, res) => {
  try {
    const hostId = String(req.user._id || req.user.id);
    const { myPropertyIds, rawBookings } = await loadHostContext(hostId);
    const features = await buildGuestFeatureVectors(rawBookings, myPropertyIds);

    const headers = [
      "guest_id",
      "guest_name",
      "total_bookings",
      "total_nights",
      "total_spend_inr",
      "avg_lead_time_days",
      "avg_stay_nights",
      "days_since_last_booking",
      "reviews_written",
      "avg_rating_given",
      "verified_payments",
      "is_repeat_guest",
      "churn_risk",
    ];

    const escape = (val) => {
      let s = val === null || val === undefined ? "" : String(val);
      // Prevent CSV formula injection in spreadsheet apps (Excel / Sheets)
      if (/^[=+\-@\t\r]/.test(s)) {
        s = `'${s}`;
      }
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const lines = [
      headers.join(","),
      ...features.map((row) => headers.map((h) => escape(row[h])).join(",")),
    ];

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="homelyhub_guest_churn_features.csv"'
    );
    res.status(200).send(lines.join("\n"));
  } catch (error) {
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const verifyHostBookingPayment = async (req, res) => {
  try {
    const hostId = String(req.user._id || req.user.id);
    const { bookingId } = req.params;
    const { status = "verified_by_host" } = req.body || {};

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ status: "fail", message: "Booking not found." });
    }

    const propertyId = booking.property?._id || booking.property;
    const property = await Property.findById(propertyId);
    if (!property || String(property.userId) !== hostId) {
      return res.status(403).json({
        status: "fail",
        message: "Only the property owner can verify this payment.",
      });
    }

    const allowedStatuses = ["verified_by_host", "confirmed_utr", "pending_verification"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        status: "fail",
        message: `Invalid payment status. Allowed: ${allowedStatuses.join(", ")}.`,
      });
    }
    const updated = await Booking.updatePaymentStatus(bookingId, status);
    invalidateResponseCache("host:");

    res.status(200).json({ status: "success", data: updated });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};

export const updateHostCheckinStatus = async (req, res) => {
  try {
    const hostId = String(req.user._id || req.user.id);
    const { bookingId } = req.params;
    const { checkinStatus = "expected" } = req.body || {};

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ status: "fail", message: "Booking not found." });
    }

    const propertyId = booking.property?._id || booking.property;
    const property = await Property.findById(propertyId);
    if (!property || String(property.userId) !== hostId) {
      return res.status(403).json({
        status: "fail",
        message: "Only the property owner can update stay status.",
      });
    }

    const allowed = ["expected", "checked_in", "checked_out"];
    if (!allowed.includes(checkinStatus)) {
      return res.status(400).json({ status: "fail", message: "Invalid check-in status." });
    }

    const updated = await Booking.updateCheckinStatus(bookingId, checkinStatus);
    invalidateResponseCache("host:");
    res.status(200).json({ status: "success", data: updated });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};

export const applySmartPrice = async (req, res) => {
  try {
    const hostId = String(req.user._id || req.user.id);
    const { propertyId } = req.params;
    const { price } = req.body;

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ status: "fail", message: "Property not found." });
    }
    if (String(property.userId) !== hostId) {
      return res.status(403).json({
        status: "fail",
        message: "Only the property owner can update pricing.",
      });
    }

    const newPrice = Number(price);
    if (!Number.isFinite(newPrice) || newPrice < 500) {
      return res.status(400).json({
        status: "fail",
        message: "Price must be at least ₹500.",
      });
    }

    const updated = await Property.updateById(propertyId, { price: newPrice });
    invalidateResponseCache("listings:");
    invalidateResponseCache(`detail:${propertyId}`);
    invalidateResponseCache("host:");
    res.status(200).json({ status: "success", data: updated });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};
