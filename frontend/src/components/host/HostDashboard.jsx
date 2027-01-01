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
} from "lucide-react";
import toast from "react-hot-toast";
import ProgressSteps from "../ProgressSteps";
import LoadingSpinner from "../LoadingSpinner";
import { axiosInstance } from "../../utils/axios";
import { invalidatePropertiesCache } from "../../store/Property/property-action";
import { invalidatePropertyDetailCache } from "../../store/PropertyDetails/propertyDetails-action";

const HostDashboard = () => {
  const { isAuthenticated } = useSelector((state) => state.user);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [query, setQuery] = useState("");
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

  const filteredListings = useMemo(() => {
    const list = data?.listings || [];
    const q = query.trim().toLowerCase();
    const matched = q
      ? list.filter(
          (l) =>
            l.propertyName.toLowerCase().includes(q) ||
            l.city.toLowerCase().includes(q)
        )
      : list;
    return matched;
  }, [data, query]);

  const visibleListings = showAllPricing
    ? filteredListings
    : filteredListings.slice(0, 12);

  if (!isAuthenticated) {
    return (
      <main className="hh-page hh-empty">
        <h3>Owner access required</h3>
        <p>Log in to manage incoming guest bookings, UPI payments, and pricing.</p>
        <Link to="/login" className="hh-btn-primary">
          Go to Login
        </Link>
      </main>
    );
  }

  return (
    <main className="hh-page">
      <ProgressSteps />

      <div className="hh-section-head">
        <div>
          <h1>Host Hub</h1>
          <p className="hh-reviews-sub">
            Track revenue, verify LinkPe UPI transfers, and optimize nightly rates.
          </p>
        </div>
        <Link to="/accomodationform" className="hh-btn-primary">
          + Add new place
        </Link>
      </div>

      {loading || !data ? (
        <LoadingSpinner label="Loading your Host Hub..." />
      ) : (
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
                <span>Bookings</span>
                <strong>{data.kpis.totalBookings}</strong>
                <small>
                  {data.kpis.pendingUpiCount > 0
                    ? `${data.kpis.pendingUpiCount} awaiting UPI check`
                    : "All payments verified"}
                </small>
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
                <small>
                  Across {data.kpis.totalReviews}{" "}
                  {data.kpis.totalReviews === 1 ? "review" : "reviews"}
                </small>
              </div>
            </div>
          </section>

          <section className="hh-host-panel">
            <div className="hh-host-panel-head">
              <div>
                <h2>Incoming Guest Bookings &amp; UPI Verification</h2>
                <p className="hh-reviews-sub">
                  Confirm guest UTR references directly against your UPI app.
                </p>
              </div>
            </div>

            {data.incomingBookings.length === 0 ? (
              <div className="hh-host-empty">
                <Clock size={26} />
                <p>No incoming bookings yet. Share your listing links below to get started!</p>
              </div>
            ) : (
              <div className="hh-table-wrap">
                <table className="hh-host-table">
                  <thead>
                    <tr>
                      <th>Guest</th>
                      <th>Property</th>
                      <th>Stay Dates</th>
                      <th>Amount</th>
                      <th>UPI / UTR Ref</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.incomingBookings.map((b) => {
                      const isVerified = b.paymentStatus === "verified_by_host";
                      return (
                        <tr key={b._id}>
                          <td>
                            <strong>{b.guest?.name || "Guest"}</strong>
                            <span className="hh-cell-sub">{b.guest?.email}</span>
                          </td>
                          <td>{b.property?.propertyName || "Property"}</td>
                          <td>
                            {b.fromDate} → {b.toDate}
                            <span className="hh-cell-sub">
                              {b.numberOfnights}N · {b.guests}G
                            </span>
                          </td>
                          <td>
                            <strong>₹{Number(b.price).toLocaleString("en-IN")}</strong>
                          </td>
                          <td>
                            <code>{b.utrNumber || "Not provided"}</code>
                          </td>
                          <td>
                            <span
                              className={`hh-status-chip${
                                isVerified ? " verified" : " pending"
                              }`}
                            >
                              {isVerified ? (
                                <>
                                  <CheckCircle2 size={13} /> Verified
                                </>
                              ) : (
                                <>
                                  <Clock size={13} /> Pending Check
                                </>
                              )}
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
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="hh-table-wrap">
              <table className="hh-host-table">
                <thead>
                  <tr>
                    <th>Listing</th>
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
        </>
      )}
    </main>
  );
};

export default HostDashboard;
