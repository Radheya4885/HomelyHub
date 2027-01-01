import React, { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Star, Pencil, Trash2, Check, X } from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../../utils/axios";

const StarRow = ({ value, size = 16 }) => (
  <span className="hh-stars" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={size}
        className={star <= Math.round(value) ? "hh-star-filled" : "hh-star-empty"}
        fill={star <= Math.round(value) ? "currentColor" : "none"}
      />
    ))}
  </span>
);

const StarPicker = ({ value, onChange }) => {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;

  return (
    <div className="hh-star-picker" onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={`hh-star-btn${star <= display ? " active" : ""}`}
          onMouseEnter={() => setHovered(star)}
          onClick={() => onChange(star)}
          aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
        >
          <Star
            size={22}
            fill={star <= display ? "currentColor" : "none"}
          />
        </button>
      ))}
      <span className="hh-star-label">
        {display ? `${display} / 5` : "Select rating"}
      </span>
    </div>
  );
};

const formatDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

const ReviewsSection = ({ propertyId, onSummaryChange }) => {
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    count: 0,
    averageRating: 0,
    breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    canReview: false,
    hasBooked: false,
    loaded: false,
  });
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await axiosInstance.get(
        `/v1/rent/listing/${propertyId}/reviews`
      );
      const nextSummary = {
        count: data.count || 0,
        averageRating: data.averageRating || 0,
        breakdown: data.breakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        canReview: Boolean(data.canReview),
        hasBooked: Boolean(data.hasBooked),
        loaded: true,
      };
      setReviews(data.data || []);
      setSummary(nextSummary);
      if (typeof onSummaryChange === "function") {
        onSummaryChange(nextSummary);
      }
    } catch (error) {
      console.error("Failed to load reviews:", error);
    } finally {
      setLoading(false);
    }
  }, [propertyId, onSummaryChange]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews, isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error("Please write a short comment before posting.");
      return;
    }
    try {
      setSubmitting(true);
      await axiosInstance.post(`/v1/rent/listing/${propertyId}/reviews`, {
        rating,
        comment: comment.trim(),
      });
      setComment("");
      setRating(5);
      toast.success("Thanks! Your review has been posted.");
      await loadReviews();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not submit your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (review) => {
    setEditingId(review._id);
    setEditRating(review.rating);
    setEditComment(review.comment);
  };

  const handleUpdate = async (reviewId) => {
    if (!editComment.trim()) {
      toast.error("Review comment cannot be empty.");
      return;
    }
    try {
      await axiosInstance.patch(
        `/v1/rent/listing/${propertyId}/reviews/${reviewId}`,
        { rating: editRating, comment: editComment.trim() }
      );
      setEditingId(null);
      toast.success("Review updated.");
      await loadReviews();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update review.");
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      await axiosInstance.delete(
        `/v1/rent/listing/${propertyId}/reviews/${reviewId}`
      );
      toast.success("Review deleted.");
      await loadReviews();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete review.");
    }
  };

  const currentUserId = String(user?._id || user?.id || "");

  return (
    <section className="hh-reviews-section" id="reviews">
      <div className="hh-reviews-header">
        <div>
          <h2>Guest reviews</h2>
          <p className="hh-reviews-sub">
            Honest feedback from travelers who stayed here.
          </p>
        </div>

        <div className="hh-reviews-score-card">
          <div className="hh-score-big">
            <Star size={24} className="hh-star-filled" fill="currentColor" />
            <span>
              {summary.count > 0 ? summary.averageRating.toFixed(1) : "New"}
            </span>
          </div>
          <span className="hh-score-count">
            {summary.count} {summary.count === 1 ? "review" : "reviews"}
          </span>
        </div>
      </div>

      {summary.count > 0 && (
        <div className="hh-rating-bars">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = summary.breakdown?.[star] || 0;
            const pct = summary.count > 0 ? (count / summary.count) * 100 : 0;
            return (
              <div className="hh-rating-bar-row" key={star}>
                <span className="hh-bar-label">{star} ★</span>
                <div className="hh-bar-track">
                  <div className="hh-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="hh-bar-count">{count}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="hh-review-form-card">
        <h3>Write a review</h3>
        {!isAuthenticated ? (
          <div className="hh-review-login-prompt">
            <p>Log in after booking this stay to share your experience.</p>
            <Link to="/login" className="hh-btn-primary">
              Log in to review
            </Link>
          </div>
        ) : !summary.loaded ? (
          <p className="hh-reviews-sub">Checking your booking status...</p>
        ) : !summary.canReview ? (
          <div className="hh-review-login-prompt">
            <p>
              <strong>Verified stays only:</strong> Book this property first to
              unlock leaving a review.
            </p>
            <button
              type="button"
              className="hh-btn-primary"
              onClick={() => window.scrollTo({ top: 320, behavior: "smooth" })}
            >
              Book this stay
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="hh-review-form">
            <StarPicker value={rating} onChange={setRating} />
            <textarea
              rows="3"
              placeholder="Share what you liked about the stay, location, cleanliness, or host..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={1500}
              required
            />
            <div className="hh-review-form-foot">
              <span className="hh-char-count">{comment.length} / 1500</span>
              <button
                type="submit"
                className="hh-btn-primary"
                disabled={submitting}
              >
                {submitting ? "Posting..." : "Post review"}
              </button>
            </div>
          </form>
        )}
      </div>

      {loading ? (
        <p className="hh-reviews-loading">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <div className="hh-reviews-empty">
          <p>No reviews yet. Be the first guest to share your thoughts!</p>
        </div>
      ) : (
        <div className="hh-reviews-list">
          {reviews.map((review) => {
            const isOwner =
              isAuthenticated && String(review.user) === currentUserId;
            const isEditing = editingId === review._id;

            return (
              <article className="hh-review-card" key={review._id}>
                <div className="hh-review-top">
                  <div className="hh-reviewer">
                    {review.userAvatar ? (
                      <img
                        src={review.userAvatar}
                        alt={review.userName}
                        className="hh-reviewer-avatar"
                      />
                    ) : (
                      <span className="hh-reviewer-avatar placeholder">
                        {(review.userName || "G")[0].toUpperCase()}
                      </span>
                    )}
                    <div>
                      <strong>{review.userName}</strong>
                      <span className="hh-review-date">
                        {formatDate(review.createdAt)}
                        {review.updatedAt ? " · edited" : ""}
                      </span>
                    </div>
                  </div>

                  <div className="hh-review-actions">
                    {!isEditing && <StarRow value={review.rating} size={15} />}
                    {isOwner && !isEditing && (
                      <div className="hh-owner-btns">
                        <button
                          type="button"
                          className="hh-icon-btn"
                          onClick={() => startEdit(review)}
                          aria-label="Edit review"
                          title="Edit review"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="hh-icon-btn danger"
                          onClick={() => handleDelete(review._id)}
                          aria-label="Delete review"
                          title="Delete review"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <div className="hh-edit-review-box">
                    <StarPicker value={editRating} onChange={setEditRating} />
                    <textarea
                      rows="3"
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      maxLength={1500}
                    />
                    <div className="hh-edit-review-btns">
                      <button
                        type="button"
                        className="hh-btn-primary"
                        onClick={() => handleUpdate(review._id)}
                      >
                        <Check size={15} />
                        Save
                      </button>
                      <button
                        type="button"
                        className="hh-btn-ghost"
                        onClick={() => setEditingId(null)}
                      >
                        <X size={15} />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="hh-review-comment">{review.comment}</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ReviewsSection;
