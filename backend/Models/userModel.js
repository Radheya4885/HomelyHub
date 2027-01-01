import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { isUsingMongo } from "../utils/db.js";
import { generateId, readCollection, writeCollection } from "../utils/localStore.js";
import { getSeedUsers } from "../utils/seedData.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please enter your name"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please enter your email"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Please enter your password"],
      minlength: 6,
      select: false,
    },
    phoneNumber: {
      type: String,
      default: "",
    },
    avatar: {
      url: {
        type: String,
        default: "",
      },
    },
    role: {
      type: String,
      default: "user",
    },
    wishlist: [
      {
        type: String,
      },
    ],
    passwordResetToken: String,
    passwordResetExpires: Date,
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.correctPassword = async function (candidatePassword, userPassword) {
  return bcrypt.compare(candidatePassword, userPassword);
};

const MongooseUser = mongoose.models.User || mongoose.model("User", userSchema);

const getLocalUsers = () => readCollection("users", getSeedUsers);
const saveLocalUsers = (items) => writeCollection("users", items);

export const sanitizeUser = (user) => {
  if (!user) return null;
  const plain = typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete plain.password;
  delete plain.passwordResetToken;
  delete plain.passwordResetExpires;
  plain.id = String(plain._id || plain.id);
  return plain;
};

export const User = {
  async findOneByEmail(email, includePassword = false) {
    const normalized = String(email || "").toLowerCase().trim();
    if (isUsingMongo()) {
      const q = MongooseUser.findOne({ email: normalized });
      return includePassword ? q.select("+password") : q;
    }
    const users = getLocalUsers();
    const user = users.find((u) => String(u.email).toLowerCase() === normalized);
    if (!user) return null;
    return includePassword ? { ...user } : sanitizeUser(user);
  },

  async findById(id, includePassword = false) {
    if (isUsingMongo()) {
      const q = MongooseUser.findById(id);
      return includePassword ? q.select("+password") : q;
    }
    const users = getLocalUsers();
    const user = users.find((u) => String(u._id) === String(id));
    if (!user) return null;
    return includePassword ? { ...user } : sanitizeUser(user);
  },

  async findByResetToken(hashedToken) {
    if (isUsingMongo()) {
      return MongooseUser.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: Date.now() },
      });
    }
    const users = getLocalUsers();
    return (
      users.find(
        (u) =>
          u.passwordResetToken === hashedToken &&
          Number(u.passwordResetExpires) > Date.now()
      ) || null
    );
  },

  async create(data) {
    if (isUsingMongo()) {
      return MongooseUser.create(data);
    }
    const users = getLocalUsers();
    const id = generateId();
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const name = data.name || "Guest";
    const doc = {
      _id: id,
      id,
      name,
      email: String(data.email).toLowerCase().trim(),
      phoneNumber: data.phoneNumber || "",
      password: hashedPassword,
      avatar: data.avatar || {
        url: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=e11d48`,
      },
      role: "user",
      createdAt: new Date().toISOString(),
    };
    users.push(doc);
    saveLocalUsers(users);
    return doc;
  },

  async updateById(id, updates) {
    if (isUsingMongo()) {
      if (updates.password) {
        const user = await MongooseUser.findById(id).select("+password");
        if (!user) return null;
        Object.assign(user, updates);
        await user.save();
        return user;
      }
      return MongooseUser.findByIdAndUpdate(id, updates, { new: true });
    }
    const users = getLocalUsers();
    const idx = users.findIndex((u) => String(u._id) === String(id));
    if (idx === -1) return null;
    const next = { ...users[idx], ...updates };
    if (updates.password) {
      next.password = await bcrypt.hash(updates.password, 10);
    }
    users[idx] = next;
    saveLocalUsers(users);
    return next;
  },

  async comparePassword(candidate, hashed) {
    return bcrypt.compare(candidate, hashed);
  },

  async toggleWishlist(userId, propertyId) {
    const pid = String(propertyId);
    if (isUsingMongo()) {
      const user = await MongooseUser.findById(userId);
      if (!user) return null;
      const list = (user.wishlist || []).map(String);
      const exists = list.includes(pid);
      user.wishlist = exists ? list.filter((id) => id !== pid) : [pid, ...list];
      await user.save();
      return user.wishlist;
    }
    const users = getLocalUsers();
    const idx = users.findIndex((u) => String(u._id) === String(userId));
    if (idx === -1) return null;
    const list = (users[idx].wishlist || []).map(String);
    const exists = list.includes(pid);
    users[idx].wishlist = exists
      ? list.filter((id) => id !== pid)
      : [pid, ...list];
    saveLocalUsers(users);
    return users[idx].wishlist;
  },
};
