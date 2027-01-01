import mongoose from "mongoose";
import { isUsingMongo } from "../utils/db.js";
import { generateId, readCollection, writeCollection } from "../utils/localStore.js";

const reviewSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    userAvatar: {
      type: String,
      default: "",
    },
    rating: {
      type: Number,
      required: [true, "Please provide a rating between 1 and 5"],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, "Please write a short review comment"],
      trim: true,
      maxlength: 1500,
    },
  },
  { timestamps: true }
);

const MongooseReview = mongoose.models.Review || mongoose.model("Review", reviewSchema);

const getSeedReviews = () => {
  const properties = readCollection("properties", () => []);
  const samples = [
    {
      userName: "Ananya Verma",
      rating: 5,
      comment:
        "Spotless interiors, fast Wi-Fi, and such a peaceful atmosphere. The check-in was effortless and the views looked even better than the photos!",
      daysAgo: 6,
    },
    {
      userName: "Rohan Mehta",
      rating: 4,
      comment:
        "Great location and very responsive host. Would happily stay here again on my next trip.",
      daysAgo: 18,
    },
    {
      userName: "Priya Nair",
      rating: 5,
      comment:
        "Thoughtfully designed space with everything we needed for a relaxing weekend getaway. Highly recommended!",
      daysAgo: 11,
    },
  ];

  const seeded = [];
  properties.forEach((prop, idx) => {
    const first = samples[idx % samples.length];
    const second = samples[(idx + 1) % samples.length];
    [first, second].forEach((s, sIdx) => {
      seeded.push({
        _id: generateId(),
        property: String(prop._id),
        user: `seed_reviewer_${idx}_${sIdx}`,
        userName: s.userName,
        userAvatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
          s.userName
        )}&backgroundColor=${sIdx === 0 ? "e11d48" : "0f766e"}`,
        rating: s.rating,
        comment: s.comment,
        createdAt: new Date(
          Date.now() - (s.daysAgo + idx * 2) * 24 * 60 * 60 * 1000
        ).toISOString(),
      });
    });
  });

  return seeded;
};

const getLocalReviews = () => readCollection("reviews", getSeedReviews);
const saveLocalReviews = (items) => {
  cachedSummaryMap = null;
  writeCollection("reviews", items);
};

let cachedSummaryMap = null;

export const Review = {
  async findByProperty(propertyId) {
    if (isUsingMongo()) {
      return MongooseReview.find({ property: propertyId }).sort({ createdAt: -1 });
    }
    const items = getLocalReviews();
    return items
      .filter((r) => String(r.property) === String(propertyId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async findByPropertyIds(propertyIds = []) {
    const idSet = new Set(propertyIds.map(String));
    if (idSet.size === 0) return [];
    if (isUsingMongo()) {
      return MongooseReview.find({ property: { $in: [...idSet] } });
    }
    return getLocalReviews().filter((r) => idSet.has(String(r.property)));
  },

  async findById(reviewId) {
    if (isUsingMongo()) {
      return MongooseReview.findById(reviewId);
    }
    const items = getLocalReviews();
    return items.find((r) => String(r._id) === String(reviewId)) || null;
  },

  async create(data) {
    if (isUsingMongo()) {
      return MongooseReview.create(data);
    }
    const items = getLocalReviews();
    const doc = {
      _id: generateId(),
      property: String(data.property),
      user: String(data.user),
      userName: data.userName,
      userAvatar: data.userAvatar || "",
      rating: Number(data.rating),
      comment: String(data.comment).trim(),
      createdAt: new Date().toISOString(),
    };
    items.unshift(doc);
    saveLocalReviews(items);
    return doc;
  },

  async updateById(reviewId, updates) {
    if (isUsingMongo()) {
      return MongooseReview.findByIdAndUpdate(reviewId, updates, {
        new: true,
        runValidators: true,
      });
    }
    const items = getLocalReviews();
    const idx = items.findIndex((r) => String(r._id) === String(reviewId));
    if (idx === -1) return null;
    items[idx] = {
      ...items[idx],
      ...(updates.rating !== undefined ? { rating: Number(updates.rating) } : {}),
      ...(updates.comment !== undefined ? { comment: String(updates.comment).trim() } : {}),
      updatedAt: new Date().toISOString(),
    };
    saveLocalReviews(items);
    return items[idx];
  },

  async deleteById(reviewId) {
    if (isUsingMongo()) {
      return MongooseReview.findByIdAndDelete(reviewId);
    }
    const items = getLocalReviews();
    const idx = items.findIndex((r) => String(r._id) === String(reviewId));
    if (idx === -1) return null;
    const [removed] = items.splice(idx, 1);
    saveLocalReviews(items);
    return removed;
  },

  async getSummaryMap() {
    if (!isUsingMongo() && cachedSummaryMap) {
      return cachedSummaryMap;
    }
    const all = isUsingMongo() ? await MongooseReview.find() : getLocalReviews();
    const totals = {};
    for (const r of all) {
      const pid = String(r.property);
      if (!totals[pid]) totals[pid] = { sum: 0, count: 0 };
      totals[pid].sum += Number(r.rating) || 0;
      totals[pid].count += 1;
    }
    const map = {};
    for (const [pid, { sum, count }] of Object.entries(totals)) {
      map[pid] = {
        averageRating: count > 0 ? Number((sum / count).toFixed(1)) : 0,
        reviewCount: count,
      };
    }
    if (!isUsingMongo()) {
      cachedSummaryMap = map;
    }
    return map;
  },
};
