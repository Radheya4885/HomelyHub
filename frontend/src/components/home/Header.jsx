import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Moon, Sun, Menu, User as UserIcon } from "lucide-react";
import toast from "react-hot-toast";
import { propertyAction } from "../../store/Property/property-slice";
import { getAllProperties } from "../../store/Property/property-action";
import { Logout } from "../../store/User/user-action";
import { useTheme } from "../../context/ThemeContext";
import SearchNotch from "./SearchNotch";

const TOP_TABS = [
  { key: "", label: "All", emoji: "🌍" },
  { key: "House", label: "Homes", emoji: "🏡" },
  { key: "Flat", label: "Flats", emoji: "🏢" },
  { key: "Guest House", label: "Guest Houses", emoji: "🎈" },
  { key: "Hotel", label: "Hotels", emoji: "🛎️" },
];

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const { searchParams } = useSelector((state) => state.properties);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleBrandClick = () => {
    dispatch(propertyAction.resetSearchParams());
  };

  const handleTabClick = (propertyType) => {
    dispatch(propertyAction.updateSearchParams({ propertyType, page: 1 }));
    dispatch(getAllProperties());
    if (location.pathname !== "/stays") {
      navigate("/stays");
    }
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await dispatch(Logout());
    toast.success("Logged out");
    navigate("/");
  };

  const activeType = location.pathname === "/stays" ? searchParams.propertyType || "" : null;

  return (
    <header className="hh-header hh-header-airbnb">
      {/* Row 1: Brand · Center Category Tabs · Host / Theme / User / Menu */}
      <div className="hh-topbar-row">
        <Link to="/" className="hh-brand" onClick={handleBrandClick}>
          <span className="material-symbols-outlined hh-brand-icon">
            home_pin
          </span>
          <span className="hh-brand-text">HomelyHub</span>
        </Link>

        <nav className="hh-center-tabs" aria-label="Browse categories">
          {TOP_TABS.map((tab) => {
            const isActive =
              activeType !== null
                ? activeType === tab.key
                : tab.key === "" && location.pathname === "/";
            return (
              <button
                key={tab.label}
                type="button"
                className={`hh-center-tab${isActive ? " active" : ""}`}
                onClick={() => handleTabClick(tab.key)}
              >
                <span className="hh-tab-emoji" aria-hidden="true">
                  {tab.emoji}
                </span>
                <span className="hh-tab-label">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hh-nav-right" ref={menuRef}>
          <Link
            to={isAuthenticated ? "/host/dashboard" : "/accomodationform"}
            className="hh-host-link"
          >
            {isAuthenticated ? "Host Hub" : "Become a host"}
          </Link>

          <button
            type="button"
            className="hh-circle-btn"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <Link
            to={isAuthenticated ? "/profile" : "/login"}
            className="hh-circle-btn profile"
            aria-label={isAuthenticated ? "My profile" : "Log in"}
            title={isAuthenticated ? user?.name || "Profile" : "Log in"}
          >
            {isAuthenticated && user?.avatar?.url ? (
              <img
                src={user.avatar.url}
                alt={user.name}
                className="hh-circle-avatar"
              />
            ) : isAuthenticated ? (
              <span className="hh-circle-initials">
                {(user?.name || "U")[0].toUpperCase()}
              </span>
            ) : (
              <UserIcon size={17} />
            )}
          </Link>

          <button
            type="button"
            className="hh-circle-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Open menu"
          >
            <Menu size={17} />
          </button>

          {menuOpen && (
            <div className="hh-dropdown">
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/stays"
                    className="hh-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="material-symbols-outlined">explore</span>
                    Explore Stays
                  </Link>
                  <Link
                    to="/wishlist"
                    className="hh-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="material-symbols-outlined">favorite</span>
                    Saved Stays
                  </Link>
                  <hr className="hh-dropdown-sep" />
                  <Link
                    to="/login"
                    className="hh-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="material-symbols-outlined">login</span>
                    <strong>Log in</strong>
                  </Link>
                  <Link
                    to="/signup"
                    className="hh-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="material-symbols-outlined">person_add</span>
                    Sign up
                  </Link>
                </>
              ) : (
                <>
                  <div className="hh-dropdown-head">
                    <strong>{user?.name}</strong>
                    <span>{user?.email}</span>
                  </div>
                  <Link
                    to="/stays"
                    className="hh-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className="material-symbols-outlined">explore</span>
                    Explore Stays
                  </Link>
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
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Centered Elevated Search Notch */}
      <div className="hh-search-row">
        <SearchNotch />
      </div>
    </header>
  );
};

export default Header;
