import React from "react";

const DetailsSkeleton = () => {
  return (
    <main className="hh-page hh-details-page" aria-busy="true" aria-label="Loading property details">
      <div className="hh-skeleton-line w-18 short hh-shimmer" style={{ marginBottom: 18 }} />
      <div className="hh-skeleton-line w-40 tall hh-shimmer" style={{ marginBottom: 10 }} />
      <div className="hh-skeleton-line w-50 short hh-shimmer" style={{ marginBottom: 22 }} />
      <div className="hh-gallery-skeleton">
        <div className="hh-skeleton-hero hh-shimmer" />
        <div className="hh-gallery-skeleton-side">
          <div className="hh-skeleton-tile hh-shimmer" />
          <div className="hh-skeleton-tile hh-shimmer" />
          <div className="hh-skeleton-tile hh-shimmer" />
          <div className="hh-skeleton-tile hh-shimmer" />
        </div>
      </div>
      <div className="hh-details-layout">
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="hh-skeleton-line w-50 tall hh-shimmer" />
          <div className="hh-skeleton-line w-90 hh-shimmer" />
          <div className="hh-skeleton-line w-70 hh-shimmer" />
          <div className="hh-skeleton-line w-60 hh-shimmer" />
        </div>
        <div className="hh-skeleton-booking hh-shimmer" />
      </div>
    </main>
  );
};

export default DetailsSkeleton;
