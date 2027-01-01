import { Property } from "../Models/propertyModel.js";
import { Booking } from "../Models/bookingModel.js";
import { Review } from "../Models/reviewModel.js";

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

export const getHostDashboard = async (req, res) => {
  try {
    const hostId = String(req.user._id || req.user.id);
    const [allProperties, ratingMap] = await Promise.all([
      Property.find(),
      Review.getSummaryMap(),
    ]);

    const myListings = allProperties
      .map((p) => (typeof p.toObject === "function" ? p.toObject() : { ...p }))
      .filter((p) => String(p.userId) === hostId);

    const myPropertyIds = myListings.map((p) => String(p._id));
    const incomingBookings = await Booking.findByPropertyIds(myPropertyIds);

    const bookingsByProperty = {};
    let totalRevenue = 0;
    let verifiedRevenue = 0;
    let pendingUpiCount = 0;

    for (const b of incomingBookings) {
      const pid = String(b.property?._id || b.property);
      bookingsByProperty[pid] = (bookingsByProperty[pid] || 0) + 1;
      const amt = Number(b.price) || 0;
      totalRevenue += amt;
      if (b.paymentStatus === "verified_by_host") {
        verifiedRevenue += amt;
      } else {
        pendingUpiCount += 1;
      }
    }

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
        price: Number(prop.price) || 0,
        maximumGuest: Number(prop.maximumGuest) || 1,
        image: prop.images?.[0]?.url || "",
        bookingsCount,
        averageRating: rInfo.averageRating,
        reviewCount: rInfo.reviewCount,
        pricing: buildPricingSuggestion(prop, allProperties, rInfo, bookingsCount),
      };
    });

    const averageRating =
      totalReviews > 0 ? Number((ratingWeightedSum / totalReviews).toFixed(1)) : 0;

    res.status(200).json({
      status: "success",
      kpis: {
        activeListings: myListings.length,
        totalBookings: incomingBookings.length,
        totalRevenue,
        verifiedRevenue,
        pendingUpiCount,
        averageRating,
        totalReviews,
      },
      incomingBookings,
      listings: listingsWithInsights,
    });
  } catch (error) {
    res.status(500).json({
      status: "fail",
      message: error.message || "Could not load host dashboard.",
    });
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
    const nextStatus = allowedStatuses.includes(status) ? status : "verified_by_host";
    const updated = await Booking.updatePaymentStatus(bookingId, nextStatus);

    res.status(200).json({
      status: "success",
      data: updated,
    });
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
    res.status(200).json({
      status: "success",
      data: updated,
    });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};
