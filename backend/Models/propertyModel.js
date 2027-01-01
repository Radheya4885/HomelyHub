import mongoose from "mongoose";
import { isUsingMongo } from "../utils/db.js";
import { generateId, readCollection, writeCollection } from "../utils/localStore.js";
import { getSeedProperties } from "../utils/seedData.js";

const propertySchema = new mongoose.Schema(
  {
    propertyName: {
      type: String,
      required: [true, "Please enter your property name"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Please add information about your property"],
    },
    extraInfo: {
      type: String,
      default: "Check-in responsibly and respect house rules.",
    },
    propertyType: {
      type: String,
      enum: ["House", "Flat", "Guest House", "Hotel"],
      default: "House",
    },
    roomType: {
      type: String,
      enum: ["Anytype", "Room", "Entire Home"],
      default: "Anytype",
    },
    maximumGuest: {
      type: Number,
      required: [true, "Please give the maximum number of guests allowed"],
    },
    amenities: [
      {
        name: { type: String },
        icon: { type: String },
      },
    ],
    images: [
      {
        public_id: { type: String },
        url: { type: String, required: true },
      },
    ],
    price: {
      type: Number,
      required: [true, "Please enter the price per night"],
    },
    address: {
      area: { type: String },
      city: { type: String },
      state: { type: String },
      pincode: { type: Number },
    },
    currentBookings: [
      {
        bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking" },
        fromDate: String,
        toDate: String,
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      },
    ],
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    checkInTime: { type: String, default: "13:00" },
    checkOutTime: { type: String, default: "11:00" },
  },
  { timestamps: true }
);

const MongooseProperty = mongoose.models.Property || mongoose.model("Property", propertySchema);

const getLocalProperties = () => readCollection("properties", getSeedProperties);
const saveLocalProperties = (items) => writeCollection("properties", items);

const matchesFilter = (doc, filter = {}) => {
  return Object.entries(filter).every(([key, condition]) => {
    const parts = key.split(".");
    let value = doc;
    for (const part of parts) {
      value = value?.[part];
    }

    if (condition && typeof condition === "object" && !Array.isArray(condition)) {
      if ("$regex" in condition) {
        const re = new RegExp(condition.$regex, condition.$options || "");
        return re.test(String(value ?? ""));
      }
      if ("$gte" in condition && Number(value) < Number(condition.$gte)) return false;
      if ("$lte" in condition && Number(value) > Number(condition.$lte)) return false;
      if ("$gt" in condition && Number(value) <= Number(condition.$gt)) return false;
      if ("$lt" in condition && Number(value) >= Number(condition.$lt)) return false;
      if ("$in" in condition) return condition.$in.includes(value);
      return true;
    }

    return String(value ?? "") === String(condition ?? "");
  });
};

const createLocalQuery = (initialFilter = {}) => {
  const filters = [initialFilter];
  let skipCount = 0;
  let limitCount = null;

  const queryObj = {
    isLocalQuery: true,
    find(extraFilter = {}) {
      filters.push(extraFilter);
      return queryObj;
    },
    skip(n) {
      skipCount = Math.max(0, Number(n) || 0);
      return queryObj;
    },
    limit(n) {
      const parsed = Number(n);
      limitCount = Number.isFinite(parsed) && parsed > 0 ? parsed : null;
      return queryObj;
    },
    exec() {
      let items = getLocalProperties().filter((doc) =>
        filters.every((f) => {
          if (f.$or && !f.$or.some((clause) => matchesFilter(doc, clause))) {
            return false;
          }
          if (f["amenities.name"]?.$all) {
            const names = (doc.amenities || []).map((a) => String(a.name).toLowerCase());
            const allMatch = f["amenities.name"].$all.every((wanted) =>
              names.includes(String(wanted).toLowerCase())
            );
            if (!allMatch) return false;
          }
          const remaining = {};
          for (const [k, v] of Object.entries(f)) {
            if (k !== "$or" && k !== "amenities.name") {
              remaining[k] = v;
            }
          }
          return Object.keys(remaining).length === 0 || matchesFilter(doc, remaining);
        })
      );

      if (skipCount > 0) items = items.slice(skipCount);
      if (limitCount !== null) items = items.slice(0, limitCount);
      return Promise.resolve(items);
    },
    then(resolve, reject) {
      return queryObj.exec().then(resolve, reject);
    },
    catch(reject) {
      return queryObj.exec().catch(reject);
    },
  };

  return queryObj;
};

export const Property = {
  find(filter = {}) {
    if (isUsingMongo()) return MongooseProperty.find(filter);
    return createLocalQuery(filter);
  },

  async findById(id) {
    if (isUsingMongo()) return MongooseProperty.findById(id);
    const items = getLocalProperties();
    return items.find((item) => String(item._id) === String(id)) || null;
  },

  async create(data) {
    if (isUsingMongo()) return MongooseProperty.create(data);
    const items = getLocalProperties();
    const doc = {
      _id: generateId(),
      propertyName: data.propertyName,
      description: data.description || "",
      propertyType: data.propertyType || "House",
      roomType: data.roomType || "Anytype",
      extraInfo: data.extraInfo || "Check-in responsibly and respect house rules.",
      address: {
        area: data.address?.area || "",
        city: data.address?.city || "",
        state: data.address?.state || "",
        pincode: Number(data.address?.pincode) || 0,
      },
      amenities: Array.isArray(data.amenities) ? data.amenities : [],
      checkInTime: data.checkInTime || "13:00",
      checkOutTime: data.checkOutTime || "11:00",
      maximumGuest: Number(data.maximumGuest) || 1,
      price: Number(data.price) || 0,
      images: Array.isArray(data.images) ? data.images : [],
      userId: String(data.userId || ""),
      currentBookings: Array.isArray(data.currentBookings) ? data.currentBookings : [],
      createdAt: new Date().toISOString(),
    };
    items.unshift(doc);
    saveLocalProperties(items);
    return doc;
  },

  async addBooking(propertyId, bookingEntry) {
    if (isUsingMongo()) {
      return MongooseProperty.findByIdAndUpdate(
        propertyId,
        { $push: { currentBookings: bookingEntry } },
        { new: true }
      );
    }
    const items = getLocalProperties();
    const idx = items.findIndex((item) => String(item._id) === String(propertyId));
    if (idx === -1) return null;
    items[idx].currentBookings = items[idx].currentBookings || [];
    items[idx].currentBookings.push(bookingEntry);
    saveLocalProperties(items);
    return items[idx];
  },

  async removeBooking(propertyId, bookingId) {
    if (isUsingMongo()) {
      return MongooseProperty.findByIdAndUpdate(
        propertyId,
        { $pull: { currentBookings: { bookingId } } },
        { new: true }
      );
    }
    const items = getLocalProperties();
    const idx = items.findIndex((item) => String(item._id) === String(propertyId));
    if (idx === -1) return null;
    items[idx].currentBookings = (items[idx].currentBookings || []).filter(
      (b) => String(b.bookingId) !== String(bookingId)
    );
    saveLocalProperties(items);
    return items[idx];
  },

  async updateById(id, updates) {
    if (isUsingMongo()) {
      return MongooseProperty.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      });
    }
    const items = getLocalProperties();
    const idx = items.findIndex((item) => String(item._id) === String(id));
    if (idx === -1) return null;
    items[idx] = {
      ...items[idx],
      ...updates,
      address: updates.address
        ? {
            area: updates.address.area ?? items[idx].address?.area ?? "",
            city: updates.address.city ?? items[idx].address?.city ?? "",
            state: updates.address.state ?? items[idx].address?.state ?? "",
            pincode: Number(updates.address.pincode ?? items[idx].address?.pincode) || 0,
          }
        : items[idx].address,
      maximumGuest:
        updates.maximumGuest !== undefined
          ? Number(updates.maximumGuest) || 1
          : items[idx].maximumGuest,
      price:
        updates.price !== undefined
          ? Number(updates.price) || 0
          : items[idx].price,
      updatedAt: new Date().toISOString(),
    };
    saveLocalProperties(items);
    return items[idx];
  },

  async deleteById(id) {
    if (isUsingMongo()) {
      return MongooseProperty.findByIdAndDelete(id);
    }
    const items = getLocalProperties();
    const idx = items.findIndex((item) => String(item._id) === String(id));
    if (idx === -1) return null;
    const [removed] = items.splice(idx, 1);
    saveLocalProperties(items);
    return removed;
  },
};
