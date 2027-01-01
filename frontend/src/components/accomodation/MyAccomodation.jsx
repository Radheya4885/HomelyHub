import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { deleteAccomodation } from "../../store/Accomodation/Accomodation-action";

const MyAccomodation = ({ accomodation }) => {
  const dispatch = useDispatch();
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      setDeletingId(id);
      await dispatch(deleteAccomodation(id));
      toast.success("Listing deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="main-container">
      {accomodation.map((item) => (
        <div className="myaccomodation-container row" key={item._id}>
          <div className="myaccomodation-image-container col-lg-3 col-md-3">
            <img
              className="myaccomodation-img"
              src={
                item.images?.[0]?.url ||
                "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80"
              }
              alt={item.propertyName}
            />
          </div>
          <div className="myaccomodation-information col-lg-9 col-md-9">
            <div className="myaccom-head-row">
              <h6 className="myaccomodation-hotel-name">
                {item.propertyName}
              </h6>
              <div className="myaccom-actions">
                <Link
                  to={`/accomodationform/${item._id}`}
                  className="myaccom-action-btn"
                  title="Edit listing"
                >
                  <Pencil size={15} />
                  Edit
                </Link>
                <button
                  type="button"
                  className="myaccom-action-btn danger"
                  disabled={deletingId === item._id}
                  onClick={() => handleDelete(item._id, item.propertyName)}
                  title="Delete listing"
                >
                  <Trash2 size={15} />
                  {deletingId === item._id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
            <div className="stay-information">
              <span className="info">
                <span className="material-symbols-outlined icon">
                  calendar_month
                </span>
                Check In: {item.checkInTime}
              </span>
              <span className="material-symbols-outlined icon">
                arrow_forward
              </span>
              <span className="info">
                <span className="material-symbols-outlined icon">
                  calendar_month
                </span>
                Check Out: {item.checkOutTime}
              </span>
            </div>
            <p className="myaccomodation-city">
              City: {item.address?.city}
              {item.address?.state ? `, ${item.address.state}` : ""}
            </p>
            <p className="myaccomodation-guest">
              Max guests: {item.maximumGuest}
            </p>
            <h5 className="myaccomodation-price">
              <span className="material-symbols-outlined">payments</span>
              ₹{Number(item.price).toLocaleString("en-IN")} / night
            </h5>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyAccomodation;
