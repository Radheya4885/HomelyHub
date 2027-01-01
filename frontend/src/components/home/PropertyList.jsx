import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  SlidersHorizontal,
  Star,
  Heart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { getAllProperties } from "../../store/Property/property-action";
import { propertyAction } from "../../store/Property/property-slice";
import { toggleWishlist } from "../../store/User/user-action";
import FilterModal from "./FilterModal";
import PropertyCardSkeleton from "./PropertyCardSkeleton";

const PROPERTY_TYPES = [
  { label: "All", value: "", icon: "apps" },
  { label: "House", value: "House", icon: "home" },
  { label: "Flat", value: "Flat", icon: "apartment" },
  { label: "Guest House", value: "Guest House", icon: "cottage" },
  { label: "Hotel", value: "Hotel", icon: "hotel" },
];

const PropertyList = () => {
  const dispatch = useDispatch();
  const {
    properties,
    loading,
    error,
    searchParams,
    page,
    totalPages,
    totalCount,
  } = useSelector((state) => state.properties);
  const { wishlist } = useSelector((state) => state.user);
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    dispatch(getAllProperties());
  }, [dispatch]);

  const handleTypeFilter = (value) => {
    dispatch(propertyAction.updateSearchParams({ propertyType: value }));
    dispatch(getAllProperties());
  };

  const handleApplyFilters = (filters) => {
    dispatch(propertyAction.updateSearchParams(filters));
    dispatch(getAllProperties());
  };

  const handleClearFilters = () => {
    dispatch(propertyAction.resetSearchParams());
    dispatch(getAllProperties());
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    dispatch(propertyAction.updateSearchParams({ page: nextPage }));
    dispatch(getAllProperties());
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleWishlist = async (e, propertyId) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const saved = await dispatch(toggleWishlist(propertyId));
      toast.success(saved ? "Saved to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast.error(err.message || "Could not update wishlist");
    }
  };

  const advancedCount =
    (searchParams.minPrice ? 1 : 0) +
    (searchParams.maxPrice ? 1 : 0) +
    (searchParams.roomType ? 1 : 0) +
    (searchParams.amenities?.length || 0);

  const hasFilters = Boolean(
    searchParams.city ||
      searchParams.guests ||
      searchParams.propertyType ||
      advancedCount > 0
  );

  return (
    <main className="hh-page" id="stays">
      <div className="hh-filter-bar">
        <div className="hh-type-pills">
          {PROPERTY_TYPES.map((type) => {
            const active = (searchParams.propertyType || "") === type.value;
            return (
              <button
                key={type.label}
                type="button"
                className={`hh-type-pill${active ? " active" : ""}`}
                onClick={() => handleTypeFilter(type.value)}
              >
                <span className="material-symbols-outlined">{type.icon}</span>
                <span>{type.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hh-filter-actions">
          <button
            type="button"
            className={`hh-filter-trigger-btn${advancedCount > 0 ? " has-active" : ""}`}
            onClick={() => setFilterOpen(true)}
          >
            <SlidersHorizontal size={16} />
            <span>Filters</span>
            {advancedCount > 0 && (
              <span className="hh-filter-badge">{advancedCount}</span>
            )}
          </button>

          {hasFilters && (
            <button
              type="button"
              className="hh-clear-btn"
              onClick={handleClearFilters}
            >
              <span className="material-symbols-outlined">close</span>
              Clear
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <PropertyCardSkeleton count={10} />
      ) : error ? (
        <div className="hh-empty">
          <span className="material-symbols-outlined">error</span>
          <h3>Couldn&apos;t load stays</h3>
          <p>{error}</p>
        </div>
      ) : properties.length === 0 ? (
        <div className="hh-empty">
          <span className="material-symbols-outlined">search_off</span>
          <h3>No matching properties found</h3>
          <p>Try adjusting your destination, price range, or filters.</p>
          <button
            type="button"
            className="hh-btn-primary"
            onClick={handleClearFilters}
          >
            Show all stays
          </button>
        </div>
      ) : (
        <>
          <div className="hh-results-meta">
            <span>
              <strong>{totalCount}</strong>{" "}
              {totalCount === 1 ? "stay" : "stays"} available
              {totalPages > 1 ? ` · Page ${page} of ${totalPages}` : ""}
            </span>
          </div>

          <section className="hh-grid">
            {properties.map((property, idx) => {
              const isSaved = wishlist.includes(String(property._id));
              return (
                <Link
                  to={`/propertylist/${property._id}`}
                  key={property._id}
                  className="hh-card hh-card-animate"
                  style={{ animationDelay: `${Math.min(idx * 25, 350)}ms` }}
                >
                  <div className="hh-card-media">
                    <img
                      src={
                        property.images?.[0]?.url ||
                        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80"
                      }
                      alt={property.propertyName}
                      loading={idx < 5 ? "eager" : "lazy"}
                      decoding="async"
                    />
                    <span className="hh-card-badge">{property.propertyType}</span>
                    <button
                      type="button"
                      className={`hh-heart-btn${isSaved ? " saved" : ""}`}
                      onClick={(e) => handleWishlist(e, property._id)}
                      aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
                    >
                      <Heart
                        size={18}
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                  <div className="hh-card-body">
                    <div className="hh-card-row">
                      <h3 className="hh-card-title">{property.propertyName}</h3>
                      <span className="hh-card-rating">
                        <Star size={14} fill="currentColor" />
                        {property.reviewCount > 0
                          ? property.averageRating.toFixed(1)
                          : "New"}
                      </span>
                    </div>
                    <p className="hh-card-location">
                      {property.address?.area ? `${property.address.area}, ` : ""}
                      {property.address?.city}
                      {property.address?.state ? `, ${property.address.state}` : ""}
                    </p>
                    <p className="hh-card-meta">
                      {property.roomType} · Up to {property.maximumGuest} guests
                    </p>
                    <p className="hh-card-price">
                      <strong>
                        ₹{Number(property.price).toLocaleString("en-IN")}
                      </strong>{" "}
                      <span>/ night</span>
                    </p>
                  </div>
                </Link>
              );
            })}
          </section>

          {totalPages > 1 && (
            <nav className="hh-pagination" aria-label="Listings pagination">
              <button
                type="button"
                className="hh-page-btn"
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
              >
                <ChevronLeft size={16} />
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (num) => (
                  <button
                    key={num}
                    type="button"
                    className={`hh-page-num${num === page ? " active" : ""}`}
                    onClick={() => handlePageChange(num)}
                  >
                    {num}
                  </button>
                )
              )}

              <button
                type="button"
                className="hh-page-btn"
                disabled={page >= totalPages}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
                <ChevronRight size={16} />
              </button>
            </nav>
          )}
        </>
      )}

      <FilterModal
        isOpen={filterOpen}
        onClose={() => setFilterOpen(false)}
        initialFilters={searchParams}
        onApply={handleApplyFilters}
        onReset={handleClearFilters}
      />
    </main>
  );
};

export default PropertyList;
