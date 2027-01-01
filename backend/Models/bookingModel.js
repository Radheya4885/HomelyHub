import mongoose from "mongoose";
import { isUsingMongo } from "../utils/db.js";
import { generateId, readCollection, writeCollection } from "../utils/localStore.js";

const bookingSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    price: { type: Number, required: true },
    fromDate: { type: String, required: true },
    toDate: { type: String, required: true },
    guests: { type: Number, required: true },
    numberOfnights: { type: Number, default: 1 },
    orderId: { type: String },
    paymentMethod: { type: String, default: "LinkPe UPI" },
    utrNumber: { type: String, default: "" },
    upiId: { type: String, default: "" },
    paymentStatus: { type: String, default: "pending_verification" },
    checkinStatus: {
      type: String,
      enum: ["expected", "checked_in", "checked_out"],
      default: "expected",
    },
    paid: { type: Boolean, default: true },
    propertySnapshot: {
      propertyName: String,
      address: {
        area: String,
        city: String,
        state: String,
        pincode: Number,
      },
      images: [{ url: String, public_id: String }],
      price: Number,
    },
  },
  { timestamps: true }
);

const MongooseBooking = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);

const getLocalBookings = () => readCollection("bookings", () => []);
const saveLocalBookings = (items) => writeCollection("bookings", items);

export const Booking = {
  async create(data) {
    if (isUsingMongo()) return MongooseBooking.create(data);
    const items = getLocalBookings();
    const doc = {
      _id: generateId(),
      ...data,
      createdAt: new Date().toISOString(),
    };
    items.unshift(doc);
    saveLocalBookings(items);
    return doc;
  },

  async findByUser(userId) {
    if (isUsingMongo()) {
      return MongooseBooking.find({ user: userId })
        .populate("property")
        .sort({ createdAt: -1 });
    }
    const items = getLocalBookings();
    const properties = readCollection("properties", () => []);
    return items
      .filter((b) => String(b.user) === String(userId))
      .map((b) => ({
        ...b,
        property:
          properties.find((p) => String(p._id) === String(b.property)) ||
          b.propertySnapshot ||
          null,
      }));
  },

  async findById(bookingId) {
    if (isUsingMongo()) {
      return MongooseBooking.findById(bookingId).populate("property");
    }
    const items = getLocalBookings();
    const properties = readCollection("properties", () => []);
    const found = items.find((b) => String(b._id) === String(bookingId));
    if (!found) return null;
    return {
      ...found,
      property:
        properties.find((p) => String(p._id) === String(found.property)) ||
        found.propertySnapshot ||
        null,
    };
  },

  async deleteById(bookingId) {
    if (isUsingMongo()) {
      return MongooseBooking.findByIdAndDelete(bookingId);
    }
    const items = getLocalBookings();
    const idx = items.findIndex((b) => String(b._id) === String(bookingId));
    if (idx === -1) return null;
    const [removed] = items.splice(idx, 1);
    saveLocalBookings(items);
    return removed;
  },

  async hasUserBookedProperty(userId, propertyId) {
    if (!userId || !propertyId) return false;
    if (isUsingMongo()) {
      const existing = await MongooseBooking.exists({
        user: userId,
        property: propertyId,
      });
      return Boolean(existing);
    }
    const items = getLocalBookings();
    return items.some(
      (b) =>
        String(b.user) === String(userId) &&
        String(b.property) === String(propertyId)
    );
  },

  async findByPropertyIds(propertyIds = []) {
    const idSet = new Set(propertyIds.map(String));
    if (idSet.size === 0) return [];
    if (isUsingMongo()) {
      return MongooseBooking.find({ property: { $in: [...idSet] } })
        .populate("property")
        .populate("user", "name email phoneNumber avatar")
        .sort({ createdAt: -1 });
    }
    const items = getLocalBookings();
    const properties = readCollection("properties", () => []);
    const users = readCollection("users", () => []);
    return items
      .filter((b) => idSet.has(String(b.property)))
      .map((b) => {
        const guest = users.find((u) => String(u._id) === String(b.user));
        return {
          ...b,
          property:
            properties.find((p) => String(p._id) === String(b.property)) ||
            b.propertySnapshot ||
            null,
          guest: guest
            ? {
                _id: guest._id,
                name: guest.name,
                email: guest.email,
                phoneNumber: guest.phoneNumber || "",
                avatar: guest.avatar,
              }
            : { name: "Guest", email: "" },
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async updatePaymentStatus(bookingId, paymentStatus) {
    if (isUsingMongo()) {
      return MongooseBooking.findByIdAndUpdate(
        bookingId,
        { paymentStatus, paid: paymentStatus !== "rejected" },
        { new: true }
      );
    }
    const items = getLocalBookings();
    const idx = items.findIndex((b) => String(b._id) === String(bookingId));
    if (idx === -1) return null;
    items[idx] = {
      ...items[idx],
      paymentStatus,
      paid: paymentStatus !== "rejected",
      updatedAt: new Date().toISOString(),
    };
    saveLocalBookings(items);
    return items[idx];
  },

  async updateCheckinStatus(bookingId, checkinStatus) {
    if (isUsingMongo()) {
      return MongooseBooking.findByIdAndUpdate(
        bookingId,
        { checkinStatus },
        { new: true }
      );
    }
    const items = getLocalBookings();
    const idx = items.findIndex((b) => String(b._id) === String(bookingId));
    if (idx === -1) return null;
    items[idx] = {
      ...items[idx],
      checkinStatus,
      updatedAt: new Date().toISOString(),
    };
    saveLocalBookings(items);
    return items[idx];
  },
};
