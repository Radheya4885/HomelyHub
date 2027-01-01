import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Waves,
  Mountain,
  Landmark,
  Trees,
  Building2,
  Compass,
  Palmtree,
  Sparkles,
  X,
} from "lucide-react";
import { propertyAction } from "../../store/Property/property-slice";
import { getAllProperties } from "../../store/Property/property-action";
import { diffNights, formatDMY, toIsoDate } from "../../utils/formatDate";
import "../../css/Payment.css";

const SUGGESTED_DESTINATIONS = [
  { city: "Goa", label: "North Goa, Goa", sub: "Popular beach destination", tone: "amber", icon: Waves },
  { city: "Chandigarh", label: "Chandigarh", sub: "A hidden gem", tone: "green", icon: Trees },
  { city: "Jaipur", label: "Jaipur, Rajasthan", sub: "Palaces & heritage courtyards", tone: "rose", icon: Landmark },
  { city: "Manali", label: "Manali, Himachal Pradesh", sub: "For mountain lovers", tone: "teal", icon: Mountain },
  { city: "Mumbai", label: "Mumbai, Maharashtra", sub: "For sights like Marine Drive", tone: "blue", icon: Building2 },
  { city: "Varanasi", label: "Varanasi, Uttar Pradesh", sub: "A hidden cultural gem", tone: "rose", icon: Sparkles },
  { city: "Bengaluru", label: "Bengaluru, Karnataka", sub: "Cafés, greenery & lofts", tone: "green", icon: Compass },
  { city: "Alappuzha", label: "Alappuzha, Kerala", sub: "Serene backwaters & palms", tone: "teal", icon: Palmtree },
  { city: "Udaipur", label: "Udaipur, Rajasthan", sub: "Lakeview haveli escapes", tone: "amber", icon: Landmark },
  { city: "Rishikesh", label: "Rishikesh, Uttarakhand", sub: "Rivers & peaceful retreats", tone: "blue", icon: Mountain },
  { city: "Srinagar", label: "Srinagar, J&K", sub: "Dal Lake & cedar cabins", tone: "green", icon: Mountain },
  { city: "Kochi", label: "Kochi, Kerala", sub: "Historic coast & lofts", tone: "amber", icon: Waves },
];

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const buildMonthGrid = (year, month) => {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(toIsoDate(new Date(year, month, d)));
  }
  return cells;
};

const SearchNotch = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { searchParams } = useSelector((state) => state.properties);

  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const wrapRef = useRef(null);
  const whereInputRef = useRef(null);

  const [active, setActive] = useState(null); // "where" | "when" | "who" | null
  const [city, setCity] = useState(searchParams.city || "");
  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");
  const [hoverDate, setHoverDate] = useState("");
  const [adults, setAdults] = useState(Number(searchParams.guests) || 0);
  const [children, setChildren] = useState(0);
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  useEffect(() => {
    setCity(searchParams.city || "");
    if (!searchParams.guests) {
      setAdults(0);
      setChildren(0);
    }
  }, [searchParams.city, searchParams.guests]);

  useEffect(() => {
    if (!active) return;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setActive(null);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setActive(null);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [active]);

  const filteredDestinations = useMemo(() => {
    const q = city.trim().toLowerCase();
    if (!q) return SUGGESTED_DESTINATIONS;
    return SUGGESTED_DESTINATIONS.filter(
      (d) =>
        d.label.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.sub.toLowerCase().includes(q)
    );
  }, [city]);

  const months = useMemo(() => {
    const first = { year: viewDate.year, month: viewDate.month };
    const nextD = new Date(viewDate.year, viewDate.month + 1, 1);
    const second = { year: nextD.getFullYear(), month: nextD.getMonth() };
    return [first, second].map((m) => ({
      ...m,
      label: `${MONTH_NAMES[m.month]} ${m.year}`,
      cells: buildMonthGrid(m.year, m.month),
    }));
  }, [viewDate]);

  const totalGuests = adults + children;
  const previewEnd = checkout || (checkin && hoverDate > checkin ? hoverDate : "");
  const nights = checkin && checkout ? diffNights(checkin, checkout) : 0;

  const shiftMonth = (delta) => {
    setViewDate(({ year, month }) => {
      const next = new Date(year, month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handleDayClick = (iso) => {
    if (iso < todayIso) return;
    if (!checkin || (checkin && checkout) || iso <= checkin) {
      setCheckin(iso);
      setCheckout("");
      return;
    }
    setCheckout(iso);
    setHoverDate("");
    setActive("who");
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    setActive(null);
    dispatch(
      propertyAction.updateSearchParams({
        city: city.trim(),
        guests: totalGuests > 0 ? String(totalGuests) : "",
        page: 1,
      })
    );
    dispatch(getAllProperties());
    if (location.pathname !== "/stays") navigate("/stays");
  };

  const openSegment = (seg) => {
    setActive(seg);
    if (seg === "where") {
      setTimeout(() => whereInputRef.current?.focus(), 20);
    }
  };

  const datesLabel =
    checkin && checkout
      ? `${formatDMY(checkin)} → ${formatDMY(checkout)}`
      : checkin
      ? `${formatDMY(checkin)} → Add`
      : "Add dates";

  return (
    <div className="hh-notch-wrap" ref={wrapRef}>
      <form
        className={`hh-notch${active ? " has-active" : ""}`}
        onSubmit={handleSubmit}
        role="search"
        aria-label="Search stays"
      >
        {/* WHERE */}
        <div
          className={`hh-notch-seg where${active === "where" ? " active" : ""}`}
          onClick={() => openSegment("where")}
        >
          <span className="hh-notch-label">Where</span>
          <input
            ref={whereInputRef}
            type="text"
            placeholder="Search destinations"
            value={city}
            onFocus={() => setActive("where")}
            onChange={(e) => {
              setCity(e.target.value);
              if (active !== "where") setActive("where");
            }}
          />
          {city && active === "where" && (
            <button
              type="button"
              className="hh-notch-clear"
              aria-label="Clear destination"
              onClick={(e) => {
                e.stopPropagation();
                setCity("");
                whereInputRef.current?.focus();
              }}
            >
              <X size={13} />
            </button>
          )}
        </div>

        <span className="hh-notch-divider" />

        {/* WHEN */}
        <button
          type="button"
          className={`hh-notch-seg when${active === "when" ? " active" : ""}`}
          onClick={() => openSegment(active === "when" ? null : "when")}
        >
          <span className="hh-notch-label">When</span>
          <span className={`hh-notch-value${checkin ? " filled" : ""}`}>
            {datesLabel}
          </span>
        </button>

        <span className="hh-notch-divider" />

        {/* WHO + SEARCH BUTTON */}
        <div
          className={`hh-notch-seg who${active === "who" ? " active" : ""}`}
          onClick={() => openSegment(active === "who" ? null : "who")}
        >
          <div className="hh-notch-who-text">
            <span className="hh-notch-label">Who</span>
            <span className={`hh-notch-value${totalGuests > 0 ? " filled" : ""}`}>
              {totalGuests > 0
                ? `${totalGuests} guest${totalGuests > 1 ? "s" : ""}`
                : "Add guests"}
            </span>
          </div>

          <button
            type="submit"
            className="hh-notch-search-btn"
            onClick={(e) => e.stopPropagation()}
            aria-label="Search"
          >
            <Search size={16} strokeWidth={2.5} />
            <span className="hh-notch-btn-label">Search</span>
          </button>
        </div>
      </form>

      {/* POPOVER: WHERE */}
      {active === "where" && (
        <div className="hh-notch-popover where-pop">
          <p className="hh-pop-title">Suggested destinations</p>
          <div className="hh-dest-list">
            {filteredDestinations.length === 0 ? (
              <div className="hh-dest-empty">
                No preset matches — press <strong>Search</strong> for &ldquo;{city}&rdquo;.
              </div>
            ) : (
              filteredDestinations.map(({ city: c, label, sub, tone, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  className={`hh-dest-item${city.toLowerCase() === c.toLowerCase() ? " selected" : ""}`}
                  onClick={() => {
                    setCity(c);
                    setActive("when");
                  }}
                >
                  <span className={`hh-dest-icon ${tone}`}>
                    <Icon size={20} strokeWidth={1.7} />
                  </span>
                  <span className="hh-dest-text">
                    <strong>{label}</strong>
                    <small>{sub}</small>
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* POPOVER: WHEN */}
      {active === "when" && (
        <div className="hh-notch-popover when-pop">
          <div className="hh-cal-nav">
            <button
              type="button"
              className="hh-cal-nav-btn"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="hh-cal-nav-hint">
              {!checkin
                ? "Select check-in date"
                : !checkout
                ? `Check-in ${formatDMY(checkin)} — pick check-out`
                : `${nights} night${nights > 1 ? "s" : ""} · ${formatDMY(checkin)} → ${formatDMY(checkout)}`}
            </span>
            <button
              type="button"
              className="hh-cal-nav-btn"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="hh-cal-months">
            {months.map((m, mIdx) => (
              <div className={`hh-cal-month${mIdx === 1 ? " secondary" : ""}`} key={m.label}>
                <h4 className="hh-cal-month-title">{m.label}</h4>
                <div className="hh-cal-weekdays">
                  {WEEKDAYS.map((wd) => (
                    <span key={wd}>{wd}</span>
                  ))}
                </div>
                <div className="hh-cal-days" onMouseLeave={() => setHoverDate("")}>
                  {m.cells.map((iso, idx) => {
                    if (!iso) return <span key={`e-${idx}`} />;
                    const disabled = iso < todayIso;
                    const isStart = iso === checkin;
                    const isEnd = iso === checkout;
                    const inRange = checkin && previewEnd && iso > checkin && iso < previewEnd;
                    const isPreviewEnd = !checkout && checkin && iso === previewEnd && iso > checkin;
                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled={disabled}
                        className={[
                          "hh-cal-day",
                          disabled ? "disabled" : "",
                          isStart ? "start" : "",
                          isEnd || isPreviewEnd ? "end" : "",
                          inRange ? "in-range" : "",
                          iso === todayIso ? "today" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        onMouseEnter={() => {
                          if (!disabled && checkin && !checkout) setHoverDate(iso);
                        }}
                        onClick={() => handleDayClick(iso)}
                      >
                        {Number(iso.slice(8, 10))}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="hh-cal-foot">
            <button
              type="button"
              className="hh-cal-clear-btn"
              style={{ marginLeft: 0 }}
              onClick={() => {
                setCheckin("");
                setCheckout("");
              }}
            >
              Clear dates
            </button>
            <button
              type="button"
              className="hh-cal-done-btn"
              onClick={() => setActive("who")}
            >
              Next: Guests
            </button>
          </div>
        </div>
      )}

      {/* POPOVER: WHO */}
      {active === "who" && (
        <div className="hh-notch-popover who-pop">
          <div className="hh-guest-row">
            <div>
              <strong>Adults</strong>
              <small>Ages 13 or above</small>
            </div>
            <div className="hh-stepper">
              <button
                type="button"
                disabled={adults <= 0}
                onClick={() => setAdults((v) => Math.max(0, v - 1))}
                aria-label="Decrease adults"
              >
                <Minus size={14} />
              </button>
              <span>{adults}</span>
              <button
                type="button"
                disabled={totalGuests >= 20}
                onClick={() => setAdults((v) => v + 1)}
                aria-label="Increase adults"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className="hh-guest-row">
            <div>
              <strong>Children</strong>
              <small>Ages 2–12</small>
            </div>
            <div className="hh-stepper">
              <button
                type="button"
                disabled={children <= 0}
                onClick={() => setChildren((v) => Math.max(0, v - 1))}
                aria-label="Decrease children"
              >
                <Minus size={14} />
              </button>
              <span>{children}</span>
              <button
                type="button"
                disabled={totalGuests >= 20}
                onClick={() => setChildren((v) => v + 1)}
                aria-label="Increase children"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          <div className="hh-who-foot">
            <button
              type="button"
              className="hh-cal-clear-btn"
              style={{ marginLeft: 0 }}
              onClick={() => {
                setAdults(0);
                setChildren(0);
              }}
            >
              Reset
            </button>
            <button
              type="button"
              className="hh-btn-primary"
              onClick={handleSubmit}
            >
              <Search size={14} />
              Search stays
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchNotch;
