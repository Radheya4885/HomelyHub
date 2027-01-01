import React from "react";

const PropertyCardSkeleton = ({ count = 10 }) => {
  return (
    <section className="hh-grid" aria-busy="true" aria-label="Loading stays">
      {Array.from({ length: count }).map((_, idx) => (
        <div className="hh-card hh-skeleton-card" key={idx}>
          <div className="hh-skeleton-media hh-shimmer" />
          <div className="hh-card-body">
            <div className="hh-skeleton-row">
              <div className="hh-skeleton-line w-70 hh-shimmer" />
              <div className="hh-skeleton-line w-18 hh-shimmer" />
            </div>
            <div className="hh-skeleton-line w-60 short hh-shimmer" />
            <div className="hh-skeleton-line w-50 short hh-shimmer" />
            <div className="hh-skeleton-line w-40 price hh-shimmer" />
          </div>
        </div>
      ))}
    </section>
  );
};

export default PropertyCardSkeleton;
