import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Heart, Star } from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../../utils/axios";
import { toggleWishlist } from "../../store/User/user-action";
import LoadingSpinner from "../LoadingSpinner";

const Wishlist = () => {
  const dispatch = useDispatch();
  const { wishlist } = useSelector((state) => state.user);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const { data } = await axiosInstance.get("/v1/rent/listing", {
          params: { limit: 100 },
        });
        if (!active) return;
        const saved = (data.data || []).filter((p) =>
          wishlist.includes(String(p._id))
        );
        setItems(saved);
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [wishlist]);

  const handleToggle = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await dispatch(toggleWishlist(id));
      toast.success("Removed from saved stays");
    } catch (err) {
      toast.error(err.message || "Could not update wishlist");
    }
  };

  return (
    <main className="hh-page">
      <div className="hh-section-head">
        <div>
          <h1>Saved stays</h1>
          <p className="hh-reviews-sub">
            Properties you&apos;ve hearted for future trips.
          </p>
        </div>
        <Link to="/stays" className="hh-btn-ghost">
          Explore more
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your saved stays..." />
      ) : items.length === 0 ? (
        <div className="hh-empty">
          <Heart size={44} color="#a8a29e" />
          <h3>No saved stays yet</h3>
          <p>Tap the heart icon on any listing to save it here.</p>
          <Link to="/stays" className="hh-btn-primary">
            Browse stays
          </Link>
        </div>
      ) : (
        <section className="hh-grid">
          {items.map((property) => (
            <Link
              to={`/propertylist/${property._id}`}
              key={property._id}
              className="hh-card"
            >
              <div className="hh-card-media">
                <img
                  src={
                    property.images?.[0]?.url ||
                    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80"
                  }
                  alt={property.propertyName}
                />
                <span className="hh-card-badge">{property.propertyType}</span>
                <button
                  type="button"
                  className="hh-heart-btn saved"
                  onClick={(e) => handleToggle(e, property._id)}
                  aria-label="Remove from saved"
                >
                  <Heart size={18} fill="currentColor" />
                </button>
              </div>
              <div className="hh-card-body">
                <div className="hh-card-row">
                  <h3 className="hh-card-title">{property.propertyName}</h3>
                  {property.reviewCount > 0 && (
                    <span className="hh-card-rating">
                      <Star size={14} fill="currentColor" />
                      {property.averageRating.toFixed(1)}
                    </span>
                  )}
                </div>
                <p className="hh-card-location">
                  {property.address?.city}
                  {property.address?.state ? `, ${property.address.state}` : ""}
                </p>
                <p className="hh-card-price">
                  <strong>
                    ₹{Number(property.price).toLocaleString("en-IN")}
                  </strong>{" "}
                  <span>/ night</span>
                </p>
              </div>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
};

export default Wishlist;
