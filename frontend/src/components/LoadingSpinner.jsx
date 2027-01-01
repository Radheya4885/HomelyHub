import React from "react";

const LoadingSpinner = ({ label = "Loading..." }) => {
  return (
    <div className="spinner-wrapper" role="status" aria-label={label}>
      <div className="hh-spinner-pulse">
        <div className="hh-spinner" />
      </div>
      <p>{label}</p>
    </div>
  );
};

export default LoadingSpinner;
