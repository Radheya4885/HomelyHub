import React, { useEffect, useRef, useState } from "react";
import ImagesUploading from "./ImagesUploading";
import { getAiDescription } from "../../ai/aiDescription";
import { useForm } from "@tanstack/react-form";
import { AddressField } from "./AddressField";
import AmenitiesField from "./AmenitiesField";
import {
  createAccomodation,
  getAllAccomodation,
  updateAccomodation,
} from "../../store/Accomodation/Accomodation-action";
import { axiosInstance } from "../../utils/axios";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import "../../css/Accomodation.css";

const Section = ({ icon, title, hint, children }) => (
  <section className="accf-card">
    <div className="accf-sec">
      <span className="material-symbols-outlined">{icon}</span>
      <h2>{title}</h2>
      {hint && <span className="accf-hint">{hint}</span>}
    </div>
    {children}
  </section>
);

const AccomodationForm = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.accomodation);
  const [aiLoading, setAiLoading] = useState(false);
  const [loadingExisting, setLoadingExisting] = useState(isEditing);
  const loadedIdRef = useRef(null);

  const form = useForm({
    defaultValues: {
      name: "",
      description: "",
      propertyType: undefined,
      roomType: undefined,
      extraInfo: undefined,
      images: [],
      amenities: [],
     address: {
  area: "",
  city: "",
  state: "",
  pincode: "",
},
      checkIn: "14:00",
      checkOut: "11:00",
      maximumGuest: 2,
      price: "",
    },
onSubmit: async ({ value }) => {
  try {
    if (!String(value.name || "").trim()) {
      toast.error("Please enter a property title.");
      return;
    }
    if (!Number(value.price) || Number(value.price) <= 0) {
      toast.error("Please enter a valid price per night.");
      return;
    }
    if (!Number(value.maximumGuest) || Number(value.maximumGuest) < 1) {
      toast.error("Maximum guests must be at least 1.");
      return;
    }
    if (!value.propertyType || !value.roomType) {
      toast.error("Please select both property type and room type.");
      return;
    }

    const payload = {
      propertyName: value.name,
      description: value.description,
      propertyType: value.propertyType,
      roomType: value.roomType,
      extraInfo: value.extraInfo,
      images: value.images,
      address: value.address,
      amenities: value.amenities,
      checkInTime: value.checkIn,
      checkOutTime: value.checkOut,
      maximumGuest: value.maximumGuest,
      price: value.price,
    };

    if (isEditing) {
      await dispatch(updateAccomodation(id, payload));
      toast.success("Property Updated Successfully");
    } else {
      await dispatch(createAccomodation(payload));
      toast.success("New Property Created Successfully");
    }

    // Fetch the latest accommodations from backend
    await dispatch(getAllAccomodation());

    // Now open My Accommodations with updated data
    navigate("/accomodation");
  } catch (error) {
    toast.error(
      error.response?.data?.message || error.message
    );

    console.error(error);
  }
},
  });

  useEffect(() => {
    if (!id || loadedIdRef.current === id) return;
    loadedIdRef.current = id;
    let active = true;
    const loadExisting = async () => {
      try {
        setLoadingExisting(true);
        const { data } = await axiosInstance.get(`/v1/rent/listing/${id}`);
        if (!active || !data?.data) return;
        const p = data.data;
        form.setFieldValue("name", p.propertyName || "");
        form.setFieldValue("description", p.description || "");
        form.setFieldValue("propertyType", p.propertyType || "");
        form.setFieldValue("roomType", p.roomType || "");
        form.setFieldValue("extraInfo", p.extraInfo || "");
        form.setFieldValue("images", p.images || []);
        form.setFieldValue("amenities", p.amenities || []);
        form.setFieldValue("address", {
          area: p.address?.area || "",
          city: p.address?.city || "",
          state: p.address?.state || "",
          pincode: p.address?.pincode || "",
        });
        form.setFieldValue("checkIn", p.checkInTime || "");
        form.setFieldValue("checkOut", p.checkOutTime || "");
        form.setFieldValue("maximumGuest", p.maximumGuest || 1);
        form.setFieldValue("price", p.price || "");
      } catch {
        toast.error("Could not load listing details");
        navigate("/accomodation");
      } finally {
        if (active) setLoadingExisting(false);
      }
    };
    loadExisting();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, navigate]);

  const handleAiDescription = async (field) => {
    const values = form.state.values;

    if (!values.name) {
      toast.error("Please add a title first");
      return;
    }

    setAiLoading(true);
    try {
      const description = await getAiDescription(values);
      field.handleChange(description);
      toast.success("Description added");
    } catch (error) {
      toast.error("Could not generate a description");
      console.error(error);
    }
    setAiLoading(false);
  };

  if (loadingExisting) {
    return (
      <div className="accf-page">
        <p>Loading listing details...</p>
      </div>
    );
  }

  return (
    <div className="accf-page">
      <header className="accf-hero">
        <h1>
          <span className="material-symbols-outlined">home_work</span>
          {isEditing ? "Edit your place" : "List your place"}
        </h1>
        <p>
          {isEditing ? "Update the details below" : "Fill in the details below"}
        </p>
      </header>

      <form
        className="accf-form"
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <Section icon="title" title="Title" hint="Short and catchy">
          <form.Field name="name">
            {(field) => (
              <input
                className="accf-input"
                type="text"
                placeholder="Sunny cottage near the beach"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          </form.Field>
        </Section>

        <Section icon="location_on" title="Address">
          <AddressField form={form} />
        </Section>

        <Section icon="photo_library" title="Photos" hint="At least 6">
          <form.Field name="images">
            {(field) => <ImagesUploading field={field} />}
          </form.Field>
        </Section>

        <Section icon="home" title="Property">
          <div className="accf-grid-2">
            <div className="accf-field">
              <label>Property type</label>
              <form.Field name="propertyType">
                {(field) => (
                  <select
                    className="accf-input"
                    value={field.state.value || ""}
                    onChange={(e) => field.handleChange(e.target.value)}
                  >
                    <option value="" disabled>
                      Select
                    </option>
                    <option value="House">House</option>
                    <option value="Flat">Flat</option>
                    <option value="Guest House">Guest House</option>
                    <option value="Hotel">Hotel</option>
                  </select>
                )}
              </form.Field>
            </div>

            <div className="accf-field">
              <label>Room type</label>
              <form.Field name="roomType">
                {(field) => (
                  <select
                    className="accf-input"
                    value={field.state.value || ""}
                    onChange={(e) => field.handleChange(e.target.value)}
                  >
                    <option value="" disabled>
                      Select
                    </option>
                    <option value="Anytype">Anytype</option>
                    <option value="Entire Home">Entire Home</option>
                    <option value="Room">Room</option>
                  </select>
                )}
              </form.Field>
            </div>
          </div>
        </Section>

        <Section icon="checklist" title="Amenities" hint="Pick what you offer">
          <AmenitiesField form={form} />
        </Section>

        <Section icon="gavel" title="House rules" hint="Optional">
          <form.Field name="extraInfo">
            {(field) => (
              <textarea
                className="accf-input accf-textarea"
                rows="3"
                placeholder="Check-in after 1pm, no smoking indoors..."
                value={field.state.value || ""}
                onChange={(e) => field.handleChange(e.target.value)}
              />
            )}
          </form.Field>
        </Section>

        <Section icon="description" title="Description">
          <form.Field name="description">
            {(field) => (
              <>
                <div className="accf-desc-row">
                  <span className="accf-hint">
                    Tell guests what makes your place special
                  </span>

                  <button
                    type="button"
                    className="accf-ai"
                    disabled={aiLoading}
                    onClick={() => handleAiDescription(field)}
                  >
                    <span className="material-symbols-outlined">
                      auto_awesome
                    </span>
                    {aiLoading ? "Writing..." : "Write with AI"}
                  </button>
                </div>
                <textarea
                  className="accf-input accf-textarea"
                  rows="5"
                  placeholder="Write a few lines, or let AI do it for you"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
              </>
            )}
          </form.Field>
        </Section>

        <Section icon="event" title="Stay details" hint="24 hour format">
          <div className="accf-grid-4">
            <div className="accf-field">
              <label>Check-in</label>
              <form.Field name="checkIn">
                {(field) => (
                  <input
                    className="accf-input"
                    type="time"
                    value={field.state.value || ""}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                )}
              </form.Field>
            </div>

            <div className="accf-field">
              <label>Check-out</label>
              <form.Field name="checkOut">
                {(field) => (
                  <input
                    className="accf-input"
                    type="time"
                    value={field.state.value || ""}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                )}
              </form.Field>
            </div>

            <div className="accf-field">
              <label>Guests</label>
              <form.Field name="maximumGuest">
                {(field) => (
                  <input
                    className="accf-input"
                    type="number"
                    placeholder="2"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                )}
              </form.Field>
            </div>

            <div className="accf-field">
              <label>Price / night</label>
              <form.Field name="price">
                {(field) => (
                  <input
                    className="accf-input"
                    type="number"
                    placeholder="2000"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                )}
              </form.Field>
            </div>
          </div>
        </Section>

        <button className="accf-save" type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : isEditing
            ? "Save changes"
            : "Publish listing"}
        </button>
      </form>
    </div>
  );
};

export default AccomodationForm;
