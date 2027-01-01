import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { propertyAction } from "../../store/Property/property-slice";
import { getAllProperties } from "../../store/Property/property-action";
import { Logout } from "../../store/User/user-action";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const { searchParams } = useSelector((state) => state.properties);

  const [city, setCity] = useState(searchParams.city || "");
  const [guests, setGuests] = useState(searchParams.guests || "");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setCity(searchParams.city || "");
    setGuests(searchParams.guests || "");
  }, [searchParams.city, searchParams.guests]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(propertyAction.updateSearchParams({ city: city.trim(), guests }));
    dispatch(getAllProperties());
    if (location.pathname !== "/stays") navigate("/stays");
  };

  const handleBrandClick = () => {
    setCity("");
    setGuests("");
    dispatch(propertyAction.resetSearchParams());
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await dispatch(Logout());
    toast.success("Logged out");
    navigate("/");
  };

  return (
    <header className="hh-header">
      <div className="hh-header-inner">
        <Link to="/" className="hh-brand" onClick={handleBrandClick}>
          <span className="material-symbols-outlined hh-brand-icon">
            home_pin
          </span>
          <span className="hh-brand-text">HomelyHub</span>
        </Link>

        <form className="hh-search" onSubmit={handleSearch}>
          <div className="hh-search-segment">
            <span className="material-symbols-outlined">location_on</span>
            <input
              type="text"
              placeholder="Where are you going?"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <span className="hh-search-divider" />
          <div className="hh-search-segment guests">
            <span className="material-symbols-outlined">group</span>
            <input
              type="number"
              min="1"
              max="20"
              placeholder="Guests"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
            />
          </div>
          <button type="submit" className="hh-search-btn" aria-label="Search">
            <span className="material-symbols-outlined">search</span>
          </button>
        </form>

        <div className="hh-nav-right" ref={menuRef}>
          <Link to="/stays" className="hh-host-link">
            Explore stays
          </Link>
          <Link
            to={isAuthenticated ? "/accomodationform" : "/login"}
            className="hh-host-link"
          >
            List your place
          </Link>

          {!isAuthenticated ? (
            <div className="hh-auth-links">
              <Link to="/login" className="hh-btn-ghost">
                Log in
              </Link>
              <Link to="/signup" className="hh-btn-primary">
                Sign up
              </Link>
            </div>
          ) : (
            <div className="hh-user-menu">
              <button
                type="button"
                className="hh-user-trigger"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
              >
                <span className="material-symbols-outlined">menu</span>
                {user?.avatar?.url ? (
                  <img
                    src={user.avatar.url}
                    alt={user.name}
                    className="hh-user-avatar"
                  />
                ) : (
                  <span className="hh-user-initials">
                    {(user?.name || "U")[0].toUpperCase()}
                  </span>
                )}
              </button>

              {menuOpen && (
                <div className="hh-dropdown">
                  <div className="hh-dropdown-head">
                    <strong>{user?.name}</strong>
                    <span>{user?.email}</span>
                  </div>
                  <Link
                    to="/profile"
                    className="hh-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="material-symbols-outlined">person</span>
                    My Profile
                  </Link>
                  <Link
                    to="/user/mybookings"
                    className="hh-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="material-symbols-outlined">luggage</span>
                    My Bookings
                  </Link>
                  <Link
                    to="/wishlist"
                    className="hh-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="material-symbols-outlined">favorite</span>
                    Saved Stays
                  </Link>
                  <Link
                    to="/host/dashboard"
                    className="hh-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="material-symbols-outlined">analytics</span>
                    Host Hub
                  </Link>
                  <Link
                    to="/accomodation"
                    className="hh-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="material-symbols-outlined">home_work</span>
                    My Accommodations
                  </Link>
                  <hr className="hh-dropdown-sep" />
                  <button
                    type="button"
                    className="hh-dropdown-item danger"
                    onClick={handleLogout}
                  >
                    <span className="material-symbols-outlined">logout</span>
                    Log out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
