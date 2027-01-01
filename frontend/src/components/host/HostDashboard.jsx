import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Clock,
  IndianRupee,
  Home,
  CalendarCheck,
  Star,
  Sparkles,
  Copy,
  Check,
  Pencil,
  Search,
  Download,
  Users,
  BarChart3,
  BrainCircuit,
  CalendarClock,
  LogIn,
  LogOut,
  Repeat,
} from "lucide-react";
import toast from "react-hot-toast";
import ProgressSteps from "../ProgressSteps";
import LoadingSpinner from "../LoadingSpinner";
import { axiosInstance } from "../../utils/axios";
import { invalidatePropertiesCache } from "../../store/Property/property-action";
import { invalidatePropertyDetailCache } from "../../store/PropertyDetails/propertyDetails-action";
import { formatDMY } from "../../utils/formatDate";

const STAGE_LABELS = {
  checking_in_today: "Arriving today",
  in_house: "In-house",
  checking_out_today: "Departing today",
  upcoming: "Upcoming",
  completed: "Completed",
};

const HostDashboard = () => {
  const { isAuthenticated } = useSelector((state) => state.user);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [busyId, setBusyId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const [bookingFilter, setBookingFilter] = useState("all");
  const [bookingQuery, setBookingQuery] = useState("");
  const [listingQuery, setListingQuery] = useState("");
  const [showAllPricing, setShowAllPricing] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get("/v1/rent/host/dashboard");
      setData(res.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load Host Hub");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadDashboard();
    }
  }, [isAuthenticated, loadDashboard]);

  const handleVerifyPayment = async (bookingId, nextStatus) => {
    try {
      setBusyId(bookingId);
      await axiosInstance.patch(
        `/v1/rent/host/bookings/${bookingId}/verify-payment`,
        { status: nextStatus }
      );
      toast.success(
        nextStatus === "verified_by_host"
          ? "UPI payment marked verified!"
          : "Moved back to pending"
      );
      await loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleCheckinStatus = async (bookingId, checkinStatus) => {
    try {
      setBusyId(bookingId);
      await axiosInstance.patch(
        `/v1/rent/host/bookings/${bookingId}/checkin-status`,
        { checkinStatus }
      );
      toast.success("Stay status updated");
      await loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update status");
    } finally {
      setBusyId(null);
    }
  };

  const handleApplyPrice = async (propertyId, suggestedPrice) => {
    try {
      setBusyId(propertyId);
      await axiosInstance.patch(
        `/v1/rent/host/listings/${propertyId}/apply-price`,
        { price: suggestedPrice }
      );
      invalidatePropertiesCache();
      invalidatePropertyDetailCache(propertyId);
      toast.success(
        `Updated nightly rate to ₹${Number(suggestedPrice).toLocaleString("en-IN")}`
      );
      await loadDashboard();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update price");
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyShareLink = async (propertyId) => {
    const url = `${window.location.origin}/propertylist/${propertyId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(propertyId);
      toast.success("Listing share link copied!");
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await axiosInstance.get("/v1/rent/host/export-churn-csv", {
        responseType: "blob",
      });
      const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "homelyhub_guest_churn_features.csv";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Churn feature dataset exported (CSV)!");
    } catch {
      toast.error("Could not export CSV dataset");
    }
  };

  const filteredBookings = useMemo(() => {
    const list = data?.incomingBookings || [];
    const q = bookingQuery.trim().toLowerCase();
    return list.filter((b) => {
      if (bookingFilter === "pending_upi" && b.paymentStatus === "verified_by_host") {
        return false;
      }
      if (
        bookingFilter !== "all" &&
        bookingFilter !== "pending_upi" &&
        b.stayStage !== bookingFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        String(b.guest?.name || "").toLowerCase().includes(q) ||
        String(b.guest?.email || "").toLowerCase().includes(q) ||
        String(b.property?.propertyName || "").toLowerCase().includes(q) ||
        String(b.utrNumber || "").toLowerCase().includes(q)
      );
    });
  }, [data, bookingFilter, bookingQuery]);

  const filteredListings = useMemo(() => {
    const list = data?.listings || [];
    const q = listingQuery.trim().toLowerCase();
    return q
      ? list.filter(
          (l) =>
            l.propertyName.toLowerCase().includes(q) ||
            l.city.toLowerCase().includes(q)
        )
      : list;
  }, [data, listingQuery]);

  const visibleListings = showAllPricing
    ? filteredListings
    : filteredListings.slice(0, 12);

  if (!isAuthenticated) {
    return (
      <main className="hh-page hh-empty">
        <h3>Owner access required</h3>
        <p>Log in to manage bookings, schedules, pricing, and retention analytics.</p>
        <Link to="/login" className="hh-btn-primary">
          Go to Login
        </Link>
      </main>
    );
  }

  const maxMonthlyRev = Math.max(
    1,
    ...(data?.monthlySeries || []).map((m) => m.revenue)
  );
  const typeEntries = Object.entries(data?.revenueByType || {});
  const maxTypeRev = Math.max(1, ...typeEntries.map(([, v]) => v));

  return (
    <main className="hh-page">
      <ProgressSteps />

      <div className="hh-section-head">
        <div>
          <h1>Host Business Suite</h1>
          <p className="hh-reviews-sub">
            Bookings schedule, check-in timings, revenue analytics, and ML-ready guest retention data.
          </p>
        </div>
        <div className="hh-host-top-ctas">
          <button
            type="button"
            className="hh-btn-ghost"
            onClick={handleExportCsv}
          >
            <Download size={15} />
            Export Churn CSV
          </button>
          <Link to="/accomodationform" className="hh-btn-primary">
            + Add new place
          </Link>
        </div>
      </div>

      {/* Workspace Tabs */}
      <nav className="hh-host-tabs" aria-label="Host dashboard sections">
        <button
          type="button"
          className={`hh-host-tab${activeTab === "overview" ? " active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          <BarChart3 size={16} />
          Overview
        </button>
        <button
          type="button"
          className={`hh-host-tab${activeTab === "bookings" ? " active" : ""}`}
          onClick={() => setActiveTab("bookings")}
        >
          <CalendarClock size={16} />
          Bookings &amp; Schedule
          {data?.kpis?.pendingUpiCount > 0 && (
            <span className="hh-filter-badge">{data.kpis.pendingUpiCount}</span>
          )}
        </button>
        <button
          type="button"
          className={`hh-host-tab${activeTab === "pricing" ? " active" : ""}`}
          onClick={() => setActiveTab("pricing")}
        >
          <Sparkles size={16} />
          Pricing &amp; Listings
        </button>
        <button
          type="button"
          className={`hh-host-tab${activeTab === "retention" ? " active" : ""}`}
          onClick={() => setActiveTab("retention")}
        >
          <BrainCircuit size={16} />
          Retention (ML-Ready)
        </button>
      </nav>

      {loading || !data ? (
        <LoadingSpinner label="Loading your Host Business Suite..." />
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <>
              <section className="hh-kpi-grid">
                <div className="hh-kpi-card">
                  <div className="hh-kpi-icon green">
                    <IndianRupee size={20} />
                  </div>
                  <div>
                    <span>Total Revenue</span>
                    <strong>
                      ₹{Number(data.kpis.totalRevenue).toLocaleString("en-IN")}
                    </strong>
                    <small>
                      ₹{Number(data.kpis.verifiedRevenue).toLocaleString("en-IN")} verified
                    </small>
                  </div>
                </div>

                <div className="hh-kpi-card">
                  <div className="hh-kpi-icon rose">
                    <CalendarCheck size={20} />
                  </div>
                  <div>
                    <span>Total Bookings</span>
                    <strong>{data.kpis.totalBookings}</strong>
                    <small>
                      Avg {data.kpis.avgStayNights} nights · {data.kpis.avgLeadTimeDays}d lead
                    </small>
                  </div>
                </div>

                <div className="hh-kpi-card">
                  <div className="hh-kpi-icon slate">
                    <Repeat size={20} />
                  </div>
                  <div>
                    <span>Repeat Guest Rate</span>
                    <strong>{data.kpis.repeatGuestRate}%</strong>
                    <small>{data.kpis.uniqueGuests} unique guests</small>
                  </div>
                </div>

                <div className="hh-kpi-card">
                  <div className="hh-kpi-icon amber">
                    <Star size={20} fill="currentColor" />
                  </div>
                  <div>
                    <span>Host Rating</span>
                    <strong>
                      {data.kpis.averageRating > 0
                        ? `${data.kpis.averageRating.toFixed(1)} ★`
                        : "New"}
                    </strong>
                    <small>{data.kpis.totalReviews} guest reviews</small>
                  </div>
                </div>

                <div className="hh-kpi-card">
                  <div className="hh-kpi-icon slate">
                    <Home size={20} />
                  </div>
                  <div>
                    <span>Active Listings</span>
                    <strong>{data.kpis.activeListings}</strong>
                    <small>Live on HomelyHub</small>
                  </div>
                </div>
              </section>

              {/* Operations Snapshot */}
              <section className="hh-host-panel">
                <div className="hh-host-panel-head">
                  <div>
                    <h2>Today&apos;s Operations Snapshot</h2>
                    <p className="hh-reviews-sub">
                      Live check-in and check-out flow across your properties.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="hh-btn-ghost"
                    onClick={() => setActiveTab("bookings")}
                  >
                    Open full schedule
                  </button>
                </div>

                <div className="hh-ops-grid">
                  <button
                    type="button"
                    className="hh-ops-card"
                    onClick={() => {
                      setBookingFilter("checking_in_today");
                      setActiveTab("bookings");
                    }}
                  >
                    <LogIn size={18} />
                    <strong>{data.opsSummary.checking_in_today}</strong>
                    <span>Arriving today</span>
                  </button>
                  <button
                    type="button"
                    className="hh-ops-card"
                    onClick={() => {
                      setBookingFilter("in_house");
                      setActiveTab("bookings");
                    }}
                  >
                    <Home size={18} />
                    <strong>{data.opsSummary.in_house}</strong>
                    <span>Currently hosting</span>
                  </button>
                  <button
                    type="button"
                    className="hh-ops-card"
                    onClick={() => {
                      setBookingFilter("checking_out_today");
                      setActiveTab("bookings");
                    }}
                  >
                    <LogOut size={18} />
                    <strong>{data.opsSummary.checking_out_today}</strong>
                    <span>Departing today</span>
                  </button>
                  <button
                    type="button"
                    className="hh-ops-card"
                    onClick={() => {
                      setBookingFilter("upcoming");
                      setActiveTab("bookings");
                    }}
                  >
                    <CalendarClock size={18} />
                    <strong>{data.opsSummary.upcoming}</strong>
                    <span>Upcoming</span>
                  </button>
                </div>
              </section>

              {/* Charts Row */}
              <div className="hh-charts-grid">
                <section className="hh-host-panel">
                  <h2>Monthly Revenue Trend</h2>
                  <p className="hh-reviews-sub" style={{ marginBottom: 18 }}>
                    Revenue grouped by check-in month.
                  </p>
                  {data.monthlySeries.length === 0 ? (
                    <div className="hh-host-empty">
                      <BarChart3 size={24} />
                      <p>Revenue bars will appear as bookings come in.</p>
                    </div>
                  ) : (
                    <div className="hh-bar-chart">
                      {data.monthlySeries.map((m) => {
                        const pct = Math.max(8, Math.round((m.revenue / maxMonthlyRev) * 100));
                        return (
                          <div className="hh-bar-col" key={m.month}>
                            <span className="hh-bar-val">
                              ₹{Math.round(m.revenue / 1000 * 10) / 10}k
                            </span>
                            <div className="hh-bar-vert-track">
                              <div
                                className="hh-bar-vert-fill"
                                style={{ height: `${pct}%` }}
                              />
                            </div>
                            <span className="hh-bar-month">{m.month}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="hh-host-panel">
                  <h2>Revenue by Property Type</h2>
                  <p className="hh-reviews-sub" style={{ marginBottom: 18 }}>
                    Which category drives your earnings.
                  </p>
                  <div className="hh-type-bars">
                    {typeEntries.map(([type, amount]) => {
                      const pct =
                        data.kpis.totalRevenue > 0
                          ? Math.round((amount / maxTypeRev) * 100)
                          : 0;
                      return (
                        <div className="hh-rating-bar-row hh-type-bar-row" key={type}>
                          <span className="hh-bar-label">{type}</span>
                          <div className="hh-bar-track">
                            <div
                              className="hh-bar-fill rose"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="hh-bar-count">
                            ₹{Number(amount).toLocaleString("en-IN")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* TAB 2: BOOKINGS & SCHEDULE */}
          {activeTab === "bookings" && (
            <section className="hh-host-panel">
              <div className="hh-host-panel-head">
                <div>
                  <h2>Bookings Schedule &amp; UPI Verification</h2>
                  <p className="hh-reviews-sub">
                    Exact check-in/check-out times, guest contact details, UTR verification, and live stay status.
                  </p>
                </div>
                <div className="hh-host-search">
                  <Search size={15} />
                  <input
                    type="text"
                    placeholder="Search guest, property, UTR..."
                    value={bookingQuery}
                    onChange={(e) => setBookingQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="hh-stage-pills">
                {[
                  ["all", "All"],
                  ["checking_in_today", "Arriving Today"],
                  ["in_house", "In-House"],
                  ["upcoming", "Upcoming"],
                  ["completed", "Completed"],
                  ["pending_upi", "Pending UPI"],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`hh-chip-btn${bookingFilter === key ? " active" : ""}`}
                    onClick={() => setBookingFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {filteredBookings.length === 0 ? (
                <div className="hh-host-empty">
                  <Clock size={26} />
                  <p>No bookings match this filter yet.</p>
                </div>
              ) : (
                <div className="hh-table-wrap">
                  <table className="hh-host-table">
                    <thead>
                      <tr>
                        <th>Guest</th>
                        <th>Property</th>
                        <th>Check-in &amp; Time</th>
                        <th>Check-out &amp; Time</th>
                        <th>Amount</th>
                        <th>UPI / UTR</th>
                        <th>Stay Stage</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map((b) => {
                        const isVerified = b.paymentStatus === "verified_by_host";
                        return (
                          <tr key={b._id}>
                            <td>
                              <strong>{b.guest?.name || "Guest"}</strong>
                              <span className="hh-cell-sub">{b.guest?.email}</span>
                              {b.guest?.phoneNumber && (
                                <span className="hh-cell-sub">{b.guest.phoneNumber}</span>
                              )}
                            </td>
                            <td>
                              <strong>{b.property?.propertyName || "Property"}</strong>
                              <span className="hh-cell-sub">
                                {b.numberOfnights}N · {b.guests}G
                              </span>
                            </td>
                            <td>
                              <strong>{formatDMY(b.fromDate)}</strong>
                              <span className="hh-cell-sub">From {b.checkInTime}</span>
                            </td>
                            <td>
                              <strong>{formatDMY(b.toDate)}</strong>
                              <span className="hh-cell-sub">By {b.checkOutTime}</span>
                            </td>
                            <td>
                              <strong>₹{Number(b.price).toLocaleString("en-IN")}</strong>
                            </td>
                            <td>
                              <code>{b.utrNumber || "Not added"}</code>
                              <span
                                className={`hh-status-chip ${
                                  isVerified ? "verified" : "pending"
                                }`}
                                style={{ marginTop: 4, display: "inline-flex" }}
                              >
                                {isVerified ? "Verified" : "Pending"}
                              </span>
                            </td>
                            <td>
                              <select
                                className="hh-stage-select"
                                value={b.checkinStatus || "expected"}
                                disabled={busyId === b._id}
                                onChange={(e) =>
                                  handleCheckinStatus(b._id, e.target.value)
                                }
                              >
                                <option value="expected">Expected</option>
                                <option value="checked_in">Checked In</option>
                                <option value="checked_out">Checked Out</option>
                              </select>
                              <span className="hh-cell-sub">
                                {STAGE_LABELS[b.stayStage] || "Upcoming"}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className={`hh-table-btn${isVerified ? "" : " primary"}`}
                                disabled={busyId === b._id}
                                onClick={() =>
                                  handleVerifyPayment(
                                    b._id,
                                    isVerified ? "confirmed_utr" : "verified_by_host"
                                  )
                                }
                              >
                                {isVerified ? "Undo" : "Verify Paid"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* TAB 3: PRICING & LISTINGS */}
          {activeTab === "pricing" && (
            <section className="hh-host-panel">
              <div className="hh-host-panel-head">
                <div>
                  <h2 className="hh-inline-title">
                    <Sparkles size={19} className="hh-sparkle-icon" />
                    Smart Pricing Insights &amp; Quick Share
                  </h2>
                  <p className="hh-reviews-sub">
                    Compare each stay against nearby averages and apply suggested rates in one click.
                  </p>
                </div>
                <div className="hh-host-search">
                  <Search size={15} />
                  <input
                    type="text"
                    placeholder="Filter by name or city..."
                    value={listingQuery}
                    onChange={(e) => setListingQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="hh-table-wrap">
                <table className="hh-host-table">
                  <thead>
                    <tr>
                      <th>Listing</th>
                      <th>Check-in / Out</th>
                      <th>Rating</th>
                      <th>Current</th>
                      <th>Market Avg</th>
                      <th>Smart Suggestion</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleListings.map((item) => {
                      const p = item.pricing;
                      const needsChange = p.action !== "optimal";
                      return (
                        <tr key={item._id}>
                          <td>
                            <div className="hh-host-listing-cell">
                              {item.image && (
                                <img src={item.image} alt={item.propertyName} />
                              )}
                              <div>
                                <strong>{item.propertyName}</strong>
                                <span className="hh-cell-sub">
                                  {item.city}, {item.state} · {item.bookingsCount} booking
                                  {item.bookingsCount === 1 ? "" : "s"}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="hh-cell-sub">
                              In: {item.checkInTime} · Out: {item.checkOutTime}
                            </span>
                          </td>
                          <td>
                            <span className="hh-card-rating">
                              <Star size={14} fill="currentColor" />
                              {item.reviewCount > 0
                                ? `${item.averageRating.toFixed(1)} (${item.reviewCount})`
                                : "New"}
                            </span>
                          </td>
                          <td>
                            <strong>₹{item.price.toLocaleString("en-IN")}</strong>
                          </td>
                          <td>₹{p.avgMarketPrice.toLocaleString("en-IN")}</td>
                          <td>
                            <span className={`hh-price-pill ${p.action}`}>
                              {p.action === "increase" && <TrendingUp size={13} />}
                              {p.action === "decrease" && <TrendingDown size={13} />}
                              {p.action === "optimal" && <CheckCircle2 size={13} />}
                              {p.action === "optimal"
                                ? "Optimal"
                                : `₹${p.suggestedPrice.toLocaleString("en-IN")} (${
                                    p.deltaPercent > 0 ? "+" : ""
                                  }${p.deltaPercent}%)`}
                            </span>
                            <span className="hh-cell-sub">{p.reason}</span>
                          </td>
                          <td>
                            <div className="hh-host-row-actions">
                              {needsChange && (
                                <button
                                  type="button"
                                  className="hh-table-btn primary"
                                  disabled={busyId === item._id}
                                  onClick={() =>
                                    handleApplyPrice(item._id, p.suggestedPrice)
                                  }
                                >
                                  Apply
                                </button>
                              )}
                              <button
                                type="button"
                                className="hh-icon-btn"
                                onClick={() => handleCopyShareLink(item._id)}
                                title="Copy shareable booking link"
                              >
                                {copiedId === item._id ? (
                                  <Check size={14} />
                                ) : (
                                  <Copy size={14} />
                                )}
                              </button>
                              <Link
                                to={`/accomodationform/${item._id}`}
                                className="hh-icon-btn"
                                title="Edit listing"
                              >
                                <Pencil size={14} />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredListings.length > 12 && (
                <div className="hh-host-more">
                  <button
                    type="button"
                    className="hh-btn-ghost"
                    onClick={() => setShowAllPricing((prev) => !prev)}
                  >
                    {showAllPricing
                      ? "Show fewer listings"
                      : `Show all ${filteredListings.length} listings`}
                  </button>
                </div>
              )}
            </section>
          )}

          {/* TAB 4: RETENTION & ML-READY DATA */}
          {activeTab === "retention" && (
            <section className="hh-host-panel">
              <div className="hh-host-panel-head">
                <div>
                  <h2 className="hh-inline-title">
                    <BrainCircuit size={20} className="hh-sparkle-icon" />
                    Customer Retention &amp; Churn Feature Store (ML-Ready)
                  </h2>
                  <p className="hh-reviews-sub">
                    Structured guest behavioral metrics ready to feed directly into a Python churn model (pandas / scikit-learn / XGBoost).
                  </p>
                </div>
                <button
                  type="button"
                  className="hh-btn-primary"
                  onClick={handleExportCsv}
                >
                  <Download size={15} />
                  Download CSV
                </button>
              </div>

              <div className="hh-ml-note">
                <strong>Tracked ML features:</strong>{" "}
                <code>total_bookings</code>, <code>total_nights</code>,{" "}
                <code>total_spend_inr</code>, <code>avg_lead_time_days</code>,{" "}
                <code>avg_stay_nights</code>, <code>days_since_last_booking</code>,{" "}
                <code>reviews_written</code>, <code>avg_rating_given</code>,{" "}
                <code>verified_payments</code>, <code>is_repeat_guest</code>, and
                baseline <code>churn_risk</code>.
              </div>

              {data.guestFeatures.length === 0 ? (
                <div className="hh-host-empty">
                  <Users size={26} />
                  <p>
                    Once guests book your stays, their behavioral vectors and
                    churn risk indicators will appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="hh-table-wrap">
                  <table className="hh-host-table">
                    <thead>
                      <tr>
                        <th>Guest</th>
                        <th>Bookings</th>
                        <th>Total Spend</th>
                        <th>Avg Lead Time</th>
                        <th>Avg Stay</th>
                        <th>Days Inactive</th>
                        <th>Avg Rating</th>
                        <th>Repeat?</th>
                        <th>Baseline Risk</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.guestFeatures.map((g) => (
                        <tr key={g.guest_id}>
                          <td>
                            <strong>{g.guest_name}</strong>
                            <span className="hh-cell-sub">{g.guest_email}</span>
                          </td>
                          <td>{g.total_bookings}</td>
                          <td>₹{Number(g.total_spend_inr).toLocaleString("en-IN")}</td>
                          <td>{g.avg_lead_time_days}d</td>
                          <td>{g.avg_stay_nights}N</td>
                          <td>{g.days_since_last_booking}d</td>
                          <td>
                            {g.avg_rating_given !== null
                              ? `${g.avg_rating_given} ★`
                              : "—"}
                          </td>
                          <td>{g.is_repeat_guest ? "Yes" : "No"}</td>
                          <td>
                            <span className={`hh-risk-pill ${g.churn_risk}`}>
                              {g.churn_risk}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </main>
  );
};

export default HostDashboard;
