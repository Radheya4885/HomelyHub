import { Review } from "../Models/reviewModel.js";
import { Property } from "../Models/propertyModel.js";
import { Booking } from "../Models/bookingModel.js";
import { invalidateResponseCache } from "../utils/responseCache.js";

const buildSummary = (reviews) => {
  const count = reviews.length;
  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;

  for (const r of reviews) {
    const score = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
    breakdown[score] = (breakdown[score] || 0) + 1;
    sum += Number(r.rating) || 0;
  }

  const averageRating = count > 0 ? Number((sum / count).toFixed(1)) : 0;
  return { count, averageRating, breakdown };
};

export const getReviews = async (req, res) => {
  try {
    const propertyId = req.params.id;
    const reviews = await Review.findByProperty(propertyId);
    const summary = buildSummary(reviews);

    const userId = req.user ? req.user._id || req.user.id : null;
    const hasBooked = userId
      ? await Booking.hasUserBookedProperty(userId, propertyId)
      : false;

    res.status(200).json({
      status: "success",
      ...summary,
      hasBooked,
      canReview: Boolean(userId && hasBooked),
      data: reviews,
    });
  } catch (error) {
    res.status(500).json({
      status: "fail",
      message: error.message || "Could not load reviews.",
    });
  }
};

export const createReview = async (req, res) => {
  try {
    const propertyId = req.params.id;
    const { rating, comment } = req.body;

    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        status: "fail",
        message: "Property not found.",
      });
    }

    const userId = req.user._id || req.user.id;
    const hasBooked = await Booking.hasUserBookedProperty(userId, propertyId);
    if (!hasBooked) {
      return res.status(403).json({
        status: "fail",
        message: "Only guests who have booked this stay can leave a review.",
      });
    }

    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        status: "fail",
        message: "Please select a rating between 1 and 5 stars.",
      });
    }

    const cleanComment = String(comment || "").trim();
    if (cleanComment.length < 3) {
      return res.status(400).json({
        status: "fail",
        message: "Please write a brief review comment (at least 3 characters).",
      });
    }

    const review = await Review.create({
      property: propertyId,
      user: req.user._id || req.user.id,
      userName: req.user.name || "Guest",
      userAvatar:
        req.user.avatar?.url ||
        `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
          req.user.name || "Guest"
        )}&backgroundColor=e11d48`,
      rating: numericRating,
      comment: cleanComment,
    });

    invalidateResponseCache("listings:");
    invalidateResponseCache("host:");
    res.status(201).json({
      status: "success",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message || "Could not submit review.",
    });
  }
};

export const updateReview = async (req, res) => {
  try {
    const existing = await Review.findById(req.params.reviewId);
    if (!existing) {
      return res.status(404).json({
        status: "fail",
        message: "Review not found.",
      });
    }

    const currentUserId = String(req.user._id || req.user.id);
    if (String(existing.user) !== currentUserId) {
      return res.status(403).json({
        status: "fail",
        message: "You can only edit your own reviews.",
      });
    }

    const updates = {};
    if (req.body.rating !== undefined) {
      const numericRating = Number(req.body.rating);
      if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
        return res.status(400).json({
          status: "fail",
          message: "Rating must be between 1 and 5.",
        });
      }
      updates.rating = numericRating;
    }

    if (req.body.comment !== undefined) {
      const cleanComment = String(req.body.comment).trim();
      if (cleanComment.length < 3) {
        return res.status(400).json({
          status: "fail",
          message: "Review comment must be at least 3 characters.",
        });
      }
      updates.comment = cleanComment;
    }

    const updated = await Review.updateById(req.params.reviewId, updates);
    invalidateResponseCache("listings:");
    invalidateResponseCache("host:");
    res.status(200).json({
      status: "success",
      data: updated,
    });
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message || "Could not update review.",
    });
  }
};

export const deleteReview = async (req, res) => {
  try {
    const existing = await Review.findById(req.params.reviewId);
    if (!existing) {
      return res.status(404).json({
        status: "fail",
        message: "Review not found.",
      });
    }

    const currentUserId = String(req.user._id || req.user.id);
    if (String(existing.user) !== currentUserId) {
      return res.status(403).json({
        status: "fail",
        message: "You can only delete your own reviews.",
      });
    }

    await Review.deleteById(req.params.reviewId);
    invalidateResponseCache("listings:");
    invalidateResponseCache("host:");
    res.status(200).json({
      status: "success",
      message: "Review deleted.",
    });
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message || "Could not delete review.",
    });
  }
};
