import React from "react";
import { NavLink } from "react-router-dom";

const ProgressSteps = () => {
  return (
    <nav className="progress-steps" aria-label="Account sections">
      <NavLink
        to="/profile"
        className={({ isActive }) =>
          `progress-button${isActive ? " active-button" : ""}`
        }
      >
        <span className="material-symbols-outlined">person</span>
        My Profile
      </NavLink>
      <NavLink
        to="/user/mybookings"
        className={({ isActive }) =>
          `progress-button${isActive ? " active-button" : ""}`
        }
      >
        <span className="material-symbols-outlined">luggage</span>
        My Bookings
      </NavLink>
      <NavLink
        to="/accomodation"
        className={({ isActive }) =>
          `progress-button${isActive ? " active-button" : ""}`
        }
      >
        <span className="material-symbols-outlined">home_work</span>
        My Accommodations
      </NavLink>
      <NavLink
        to="/host/dashboard"
        className={({ isActive }) =>
          `progress-button${isActive ? " active-button" : ""}`
        }
      >
        <span className="material-symbols-outlined">analytics</span>
        Host Hub
      </NavLink>
    </nav>
  );
};

export default ProgressSteps;
