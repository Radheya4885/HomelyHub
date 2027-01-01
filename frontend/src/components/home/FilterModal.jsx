import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, SlidersHorizontal } from "lucide-react";
import toast from "react-hot-toast";

const ROOM_TYPES = [
  { label: "Any room type", value: "" },
  { label: "Entire Home", value: "Entire Home" },
  { label: "Room", value: "Room" },
];

const AMENITY_OPTIONS = [
  "Wifi",
  "Kitchen",
  "Free Parking",
  "Washing Machine",
  "Tv",
  "Pool",
  "Ac",
];

const FilterModal = ({ isOpen, onClose, initialFilters, onApply, onReset }) => {
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice || "");
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice || "");
  const [roomType, setRoomType] = useState(initialFilters.roomType || "");
  const [amenities, setAmenities] = useState(initialFilters.amenities || []);

  useEffect(() => {
    if (isOpen) {
      setMinPrice(initialFilters.minPrice || "");
      setMaxPrice(initialFilters.maxPrice || "");
      setRoomType(initialFilters.roomType || "");
      setAmenities(initialFilters.amenities || []);
    }
  }, [isOpen, initialFilters]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleAmenity = (name) => {
    setAmenities((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    );
  };

  const handleApply = () => {
    const min = minPrice === "" ? null : Number(minPrice);
    const max = maxPrice === "" ? null : Number(maxPrice);
    if (min !== null && max !== null && min > max) {
      toast.error("Minimum price cannot be higher than maximum price.");
      return;
    }
    onApply({
      minPrice,
      maxPrice,
      roomType,
      amenities,
    });
    onClose();
  };

  const handleClear = () => {
    setMinPrice("");
    setMaxPrice("");
    setRoomType("");
    setAmenities([]);
    onReset();
    onClose();
  };

  return createPortal(
    <div className="hh-modal-overlay" onClick={onClose}>
      <div
        className="hh-filter-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Filter stays"
      >
        <div className="hh-filter-modal-head">
          <div className="hh-filter-modal-title">
            <SlidersHorizontal size={18} />
            <h3>Filters</h3>
          </div>
          <button
            type="button"
            className="hh-icon-btn"
            onClick={onClose}
            aria-label="Close filters"
          >
            <X size={18} />
          </button>
        </div>

        <div className="hh-filter-modal-body">
          <section className="hh-filter-group">
            <h4>Price range (per night)</h4>
            <p className="hh-filter-hint">
              Max price slider: ₹{Number(maxPrice || 15000).toLocaleString("en-IN")}
            </p>
            <input
              type="range"
              min="1000"
              max="15000"
              step="500"
              value={maxPrice || 15000}
              onChange={(e) =>
                setMaxPrice(e.target.value === "15000" ? "" : e.target.value)
              }
              className="hh-price-slider"
            />
            <div className="hh-price-inputs">
              <label>
                Min (₹)
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </label>
              <label>
                Max (₹)
                <input
                  type="number"
                  min="0"
                  placeholder="Any"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </label>
            </div>
          </section>

          <section className="hh-filter-group">
            <h4>Room type</h4>
            <div className="hh-room-type-grid">
              {ROOM_TYPES.map((rt) => (
                <button
                  key={rt.label}
                  type="button"
                  className={`hh-chip-btn${roomType === rt.value ? " active" : ""}`}
                  onClick={() => setRoomType(rt.value)}
                >
                  {rt.label}
                </button>
              ))}
            </div>
          </section>

          <section className="hh-filter-group">
            <h4>Amenities</h4>
            <div className="hh-amenity-filter-grid">
              {AMENITY_OPTIONS.map((name) => {
                const checked = amenities.includes(name);
                return (
                  <label
                    key={name}
                    className={`hh-amenity-check${checked ? " checked" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAmenity(name)}
                    />
                    <span>{name}</span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        <div className="hh-filter-modal-foot">
          <button type="button" className="hh-btn-ghost" onClick={handleClear}>
            Clear all
          </button>
          <button
            type="button"
            className="hh-btn-primary"
            onClick={handleApply}
          >
            Apply filters
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default FilterModal;
