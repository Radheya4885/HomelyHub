import React, { useMemo, useState, useRef, useEffect } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  addDaysIso,
  diffNights,
  formatDMY,
  toIsoDate,
} from "../../utils/formatDate";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const QUICK_PRESETS = [
  { label: "1 Night", nights: 1 },
  { label: "2 Nights", nights: 2 },
  { label: "3 Nights", nights: 3 },
  { label: "1 Week", nights: 7 },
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

const StayCalendar = ({
  checkin,
  checkout,
  pricePerNight = 0,
  bookedRanges = [],
  onChange,
}) => {
  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const [open, setOpen] = useState(false);
  const [hoverDate, setHoverDate] = useState("");
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const bookedSet = useMemo(() => {
    const set = new Set();
    for (const b of bookedRanges || []) {
      if (!b?.fromDate || !b?.toDate) continue;
      let cursor = String(b.fromDate).slice(0, 10);
      const end = String(b.toDate).slice(0, 10);
      let safety = 0;
      while (cursor < end && safety < 365) {
        set.add(cursor);
        cursor = addDaysIso(cursor, 1);
        safety += 1;
      }
    }
    return set;
  }, [bookedRanges]);

  const isDisabled = (iso) => iso < todayIso || bookedSet.has(iso);

  const rangeCrossesBooked = (startIso, endIso) => {
    let cursor = startIso;
    let safety = 0;
    while (cursor < endIso && safety < 365) {
      if (bookedSet.has(cursor)) return true;
      cursor = addDaysIso(cursor, 1);
      safety += 1;
    }
    return false;
  };

  const handleDayClick = (iso) => {
    if (isDisabled(iso)) return;
    if (!checkin || (checkin && checkout)) {
      onChange([iso, ""]);
      setHoverDate("");
      return;
    }
    if (iso <= checkin) {
      onChange([iso, ""]);
      setHoverDate("");
      return;
    }
    if (rangeCrossesBooked(checkin, iso)) {
      onChange([iso, ""]);
      setHoverDate("");
      return;
    }
    onChange([checkin, iso]);
    setHoverDate("");
    setOpen(false);
  };

  const applyPreset = (nights) => {
    const start = checkin && !isDisabled(checkin) ? checkin : addDaysIso(todayIso, 1);
    const end = addDaysIso(start, nights);
    if (!rangeCrossesBooked(start, end)) {
      onChange([start, end]);
      setOpen(false);
    }
  };

  const shiftMonth = (delta) => {
    setViewDate(({ year, month }) => {
      const next = new Date(year, month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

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

  const previewEnd = checkout || (checkin && hoverDate > checkin ? hoverDate : "");
  const nights = checkin && checkout ? diffNights(checkin, checkout) : 0;

  return (
    <div className="hh-cal-wrap" ref={containerRef}>
      <button
        type="button"
        className={`hh-cal-trigger${open ? " open" : ""}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <div className="hh-cal-trigger-col">
          <span className="hh-cal-kicker">Check-in</span>
          <strong className={checkin ? "" : "placeholder"}>
            {checkin ? formatDMY(checkin) : "dd/m/yyyy"}
          </strong>
        </div>
        <span className="hh-cal-sep" />
        <div className="hh-cal-trigger-col">
          <span className="hh-cal-kicker">Check-out</span>
          <strong className={checkout ? "" : "placeholder"}>
            {checkout ? formatDMY(checkout) : "dd/m/yyyy"}
          </strong>
        </div>
        <CalendarDays size={18} className="hh-cal-icon" />
      </button>

      {open && (
        <div className="hh-cal-popover" role="dialog" aria-label="Select stay dates">
          <div className="hh-cal-presets">
            {QUICK_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="hh-cal-preset-btn"
                onClick={() => applyPreset(p.nights)}
              >
                {p.label}
              </button>
            ))}
            {(checkin || checkout) && (
              <button
                type="button"
                className="hh-cal-clear-btn"
                onClick={() => {
                  onChange(["", ""]);
                  setHoverDate("");
                }}
              >
                <X size={13} />
                Clear
              </button>
            )}
          </div>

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
                ? `Check-in: ${formatDMY(checkin)} — pick check-out`
                : `${nights} night${nights > 1 ? "s" : ""} selected`}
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
              <div
                className={`hh-cal-month${mIdx === 1 ? " secondary" : ""}`}
                key={m.label}
              >
                <h4 className="hh-cal-month-title">{m.label}</h4>
                <div className="hh-cal-weekdays">
                  {WEEKDAYS.map((wd) => (
                    <span key={wd}>{wd}</span>
                  ))}
                </div>
                <div
                  className="hh-cal-days"
                  onMouseLeave={() => setHoverDate("")}
                >
                  {m.cells.map((iso, idx) => {
                    if (!iso) return <span key={`empty-${idx}`} />;
                    const disabled = isDisabled(iso);
                    const isBooked = bookedSet.has(iso);
                    const isStart = iso === checkin;
                    const isEnd = iso === checkout;
                    const inRange =
                      checkin &&
                      previewEnd &&
                      iso > checkin &&
                      iso < previewEnd &&
                      !rangeCrossesBooked(checkin, iso);
                    const isPreviewEnd =
                      !checkout && checkin && iso === previewEnd && iso > checkin;

                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled={disabled}
                        title={
                          isBooked
                            ? "Already booked"
                            : iso < todayIso
                            ? "Past date"
                            : formatDMY(iso)
                        }
                        className={[
                          "hh-cal-day",
                          disabled ? "disabled" : "",
                          isBooked ? "booked" : "",
                          isStart ? "start" : "",
                          isEnd || isPreviewEnd ? "end" : "",
                          inRange ? "in-range" : "",
                          iso === todayIso ? "today" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        onMouseEnter={() => {
                          if (!disabled && checkin && !checkout) {
                            setHoverDate(iso);
                          }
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
            <span className="hh-cal-foot-summary">
              {nights > 0 ? (
                <>
                  <strong>{nights}N</strong> ·{" "}
                  <strong>
                    ₹{(nights * Number(pricePerNight)).toLocaleString("en-IN")}
                  </strong>{" "}
                  ({formatDMY(checkin)} → {formatDMY(checkout)})
                </>
              ) : (
                "Booked dates are crossed out"
              )}
            </span>
            <button
              type="button"
              className="hh-cal-done-btn"
              onClick={() => setOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StayCalendar;
