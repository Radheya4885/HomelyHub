import React, { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { useParams, Link } from "react-router-dom";
import { Star } from "lucide-react";
import { getPropertyDetails } from "../../store/PropertyDetails/propertyDetails-action";
import DetailsSkeleton from "./DetailsSkeleton";
import PaymentForm from "./PaymentForm";
import PropertyMap from "./PropertyMap";
import ReviewsSection from "./ReviewsSection";

const PropertyDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { propertyDetails, loading, error } = useSelector(
    (state) => state.propertydetails
  );
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [reviewSummary, setReviewSummary] = useState({
    count: 0,
    averageRating: 0,
    loaded: false,
  });

  const handleSummaryChange = useCallback((nextSummary) => {
    setReviewSummary(nextSummary);
  }, []);

  useEffect(() => {
    setReviewSummary({ count: 0, averageRating: 0, loaded: false });
    setShowAllPhotos(false);
    dispatch(getPropertyDetails(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (!showAllPhotos) return;
    document.body.style.overflow = "hidden";
    const onEsc = (e) => {
      if (e.key === "Escape") setShowAllPhotos(false);
    };
    document.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onEsc);
    };
  }, [showAllPhotos]);

  if (loading || !propertyDetails) {
    if (error) {
      return (
        <div className="hh-page hh-empty">
          <span className="material-symbols-outlined">home_off</span>
          <h3>Property not found</h3>
          <p>{error}</p>
          <Link to="/" className="hh-btn-primary">
            Back to stays
          </Link>
        </div>
      );
    }
    return <DetailsSkeleton />;
  }

  const {
    propertyName,
    address,
    images = [],
    description,
    maximumGuest,
    price,
    currentBookings = [],
    amenities = [],
    extraInfo,
    checkInTime,
    checkOutTime,
    propertyType,
    roomType,
  } = propertyDetails;

  const mainImage =
    images[0]?.url ||
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80";

  return (
    <main className="hh-page hh-details-page">
      <Link to="/" className="hh-back-link">
        <span className="material-symbols-outlined">arrow_back</span>
        All stays
      </Link>

      <header className="hh-details-head">
        <h1>{propertyName}</h1>
        <div className="hh-details-subrow">
          <p className="hh-details-loc">
            <span className="material-symbols-outlined">location_on</span>
            {[address?.area, address?.city, address?.state, address?.pincode]
              .filter(Boolean)
              .join(", ")}
          </p>
          {reviewSummary.loaded && (
            <a href="#reviews" className="hh-details-rating-pill">
              <Star size={15} className="hh-star-filled" fill="currentColor" />
              <span>
                {reviewSummary.count > 0
                  ? `${reviewSummary.averageRating.toFixed(1)} · ${reviewSummary.count} ${
                      reviewSummary.count === 1 ? "review" : "reviews"
                    }`
                  : "No reviews yet"}
              </span>
            </a>
          )}
        </div>
      </header>

      <div className="hh-gallery">
        <div className="hh-gallery-main">
          <img src={mainImage} alt={propertyName} />
        </div>
        <div className="hh-gallery-side">
          {images.slice(1, 5).map((img, idx) => (
            <div key={idx} className="hh-gallery-tile">
              <img src={img.url} alt={`${propertyName} ${idx + 2}`} />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <button
            type="button"
            className="hh-show-photos-btn"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "instant" });
              setShowAllPhotos(true);
            }}
          >
            <span className="material-symbols-outlined">grid_view</span>
            Show all {images.length} photos
          </button>
        )}
      </div>

      <div className="hh-details-layout">
        <div className="hh-details-info">
          <section className="hh-info-block">
            <h2>
              {roomType} · {propertyType}
            </h2>
            <p className="hh-details-meta">
              Up to {maximumGuest} guests · Check-in {checkInTime || "13:00"} ·
              Check-out {checkOutTime || "11:00"}
            </p>
          </section>

          <section className="hh-info-block">
            <h3>About this place</h3>
            <p className="hh-description">{description}</p>
          </section>

          {amenities.length > 0 && (
            <section className="hh-info-block">
              <h3>What this place offers</h3>
              <div className="hh-amenities-grid">
                {amenities.map((amenity, idx) => (
                  <div key={idx} className="hh-amenity-item">
                    <span className="material-symbols-outlined">
                      {amenity.icon || "check_circle"}
                    </span>
                    <span>{amenity.name}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {extraInfo && (
            <section className="hh-info-block">
              <h3>House rules &amp; extra info</h3>
              <p className="hh-description">{extraInfo}</p>
            </section>
          )}
        </div>

        <aside className="hh-booking-aside">
          <PaymentForm
            propertyId={id}
            price={price}
            propertyName={propertyName}
            address={address}
            maximumGuest={maximumGuest}
            currentBookings={currentBookings}
          />
        </aside>
      </div>

      <PropertyMap propertyName={propertyName} address={address} />

      <ReviewsSection propertyId={id} onSummaryChange={handleSummaryChange} />

      {showAllPhotos &&
        createPortal(
          <div className="hh-photo-modal" role="dialog" aria-modal="true" aria-label={`${propertyName} photos`}>
            <div className="hh-photo-modal-head">
              <h2>{propertyName}</h2>
              <button
                type="button"
                className="hh-btn-ghost"
                onClick={() => setShowAllPhotos(false)}
              >
                <span className="material-symbols-outlined">close</span>
                Close photos
              </button>
            </div>
            <div className="hh-photo-modal-grid">
              {images.map((img, idx) => (
                <img key={idx} src={img.url} alt={`${propertyName} ${idx + 1}`} />
              ))}
            </div>
          </div>,
          document.body
        )}
    </main>
  );
};

export default PropertyDetails;
