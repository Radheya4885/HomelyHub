import crypto from "crypto";
import jwt from "jsonwebtoken";
import { User, sanitizeUser } from "../Models/userModel.js";

const getJwtSecret = () =>
  process.env.JWT_SECRET || "homelyhub_dev_jwt_secret_change_in_production";

const signToken = (id) =>
  jwt.sign({ id }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "90d",
  });

const createSendToken = (user, statusCode, res) => {
  const safeUser = sanitizeUser(user);
  const token = signToken(safeUser._id || safeUser.id);

  const cookieDays = Number(process.env.JWT_COOKIE_EXPIRES_IN) || 90;
  const cookieOptions = {
    expires: new Date(Date.now() + cookieDays * 24 * 60 * 60 * 1000),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };

  res.cookie("jwt", token, cookieOptions);

  res.status(statusCode).json({
    status: "success",
    token,
    user: safeUser,
  });
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isSafeHttpUrl = (val) => {
  if (!val) return true;
  try {
    const parsed = new URL(String(val));
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

export const signup = async (req, res) => {
  try {
    const { name, email, password, passwordConfirm, phoneNumber } = req.body;
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide name, email, and password.",
      });
    }

    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide a valid email address.",
      });
    }

    if (passwordConfirm !== undefined && password !== passwordConfirm) {
      return res.status(400).json({
        status: "fail",
        message: "Passwords do not match.",
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        status: "fail",
        message: "Password must be at least 6 characters long.",
      });
    }

    const existing = await User.findOneByEmail(cleanEmail);
    if (existing) {
      return res.status(409).json({
        status: "fail",
        message: "An account with this email already exists.",
      });
    }

    const newUser = await User.create({
      name: cleanName,
      email: cleanEmail,
      password,
      phoneNumber: String(phoneNumber || "").trim(),
    });

    createSendToken(newUser, 201, res);
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message || "Could not create account.",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide email and password.",
      });
    }

    const user = await User.findOneByEmail(email, true);
    if (!user || !(await User.comparePassword(password, user.password))) {
      return res.status(401).json({
        status: "fail",
        message: "Incorrect email or password.",
      });
    }

    createSendToken(user, 200, res);
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message || "Login failed.",
    });
  }
};

export const logout = (req, res) => {
  res.cookie("jwt", "loggedout", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(200).json({ status: "success", message: "Logged out successfully." });
};

export const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.jwt && req.cookies.jwt !== "loggedout") {
      token = req.cookies.jwt;
    }

    if (!token) {
      return res.status(401).json({
        status: "fail",
        message: "You are not logged in. Please log in to continue.",
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const currentUser = await User.findById(decoded.id);

    if (!currentUser) {
      return res.status(401).json({
        status: "fail",
        message: "The user belonging to this token no longer exists.",
      });
    }

    req.user = sanitizeUser(currentUser);
    next();
  } catch (error) {
    res.status(401).json({
      status: "fail",
      message: "Invalid or expired session. Please log in again.",
    });
  }
};

export const check = (req, res) => {
  res.status(200).json({
    status: "success",
    user: sanitizeUser(req.user),
  });
};

export const optionalProtect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.jwt && req.cookies.jwt !== "loggedout") {
      token = req.cookies.jwt;
    }

    if (!token) return next();
    const decoded = jwt.verify(token, getJwtSecret());
    const currentUser = await User.findById(decoded.id);
    if (currentUser) {
      req.user = sanitizeUser(currentUser);
    }
  } catch {
    // ignore invalid token for public endpoints
  }
  next();
};

export const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id || req.user.id);
    res.status(200).json({
      status: "success",
      wishlist: (user?.wishlist || []).map(String),
    });
  } catch (error) {
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const toggleWishlist = async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { propertyId } = req.params;
    const wishlist = await User.toggleWishlist(userId, propertyId);
    if (!wishlist) {
      return res.status(404).json({ status: "fail", message: "User not found." });
    }
    res.status(200).json({
      status: "success",
      saved: wishlist.includes(String(propertyId)),
      wishlist,
    });
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};

export const updateMe = async (req, res) => {
  try {
    const allowed = {};
    if (req.body.name !== undefined) {
      const cleanName = String(req.body.name).trim();
      if (!cleanName) {
        return res.status(400).json({
          status: "fail",
          message: "Name cannot be empty.",
        });
      }
      allowed.name = cleanName;
    }
    if (req.body.phoneNumber !== undefined) {
      allowed.phoneNumber = String(req.body.phoneNumber).trim();
    }
    if (req.body.avatar) {
      const avatarUrl =
        typeof req.body.avatar === "string"
          ? req.body.avatar.trim()
          : String(req.body.avatar?.url || "").trim();
      if (!isSafeHttpUrl(avatarUrl)) {
        return res.status(400).json({
          status: "fail",
          message: "Avatar URL must use http:// or https://.",
        });
      }
      allowed.avatar =
        typeof req.body.avatar === "string"
          ? { url: avatarUrl }
          : { ...req.body.avatar, url: avatarUrl };
    }

    const updated = await User.updateById(req.user._id || req.user.id, allowed);
    res.status(200).json({
      status: "success",
      user: sanitizeUser(updated),
    });
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message || "Could not update profile.",
    });
  }
};

export const updatePassword = async (req, res) => {
  try {
    const { passwordCurrent, password, passwordConfirm } = req.body;
    const user = await User.findById(req.user._id || req.user.id, true);

    if (!user || !(await User.comparePassword(passwordCurrent || "", user.password))) {
      return res.status(401).json({
        status: "fail",
        message: "Your current password is incorrect.",
      });
    }

    if (!password || String(password).length < 6) {
      return res.status(400).json({
        status: "fail",
        message: "New password must be at least 6 characters.",
      });
    }

    if (passwordConfirm !== undefined && password !== passwordConfirm) {
      return res.status(400).json({
        status: "fail",
        message: "New passwords do not match.",
      });
    }

    const updated = await User.updateById(user._id, { password });
    createSendToken(updated, 200, res);
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message || "Could not update password.",
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOneByEmail(email);
    if (!user) {
      return res.status(404).json({
        status: "fail",
        message: "No account found with that email address.",
      });
    }

    const resetToken = crypto.randomBytes(20).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    await User.updateById(user._id, {
      passwordResetToken: hashedToken,
      passwordResetExpires: Date.now() + 10 * 60 * 1000,
    });

    res.status(200).json({
      status: "success",
      message: "Password reset token generated (local dev mode).",
      resetToken,
    });
  } catch (error) {
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findByResetToken(hashedToken);
    if (!user) {
      return res.status(400).json({
        status: "fail",
        message: "Reset token is invalid or has expired.",
      });
    }

    const { password, passwordConfirm } = req.body;
    if (!password || String(password).length < 6) {
      return res.status(400).json({
        status: "fail",
        message: "Password must be at least 6 characters long.",
      });
    }
    if (passwordConfirm !== undefined && password !== passwordConfirm) {
      return res.status(400).json({
        status: "fail",
        message: "Passwords do not match.",
      });
    }

    const updated = await User.updateById(user._id, {
      password,
      passwordResetToken: undefined,
      passwordResetExpires: undefined,
    });

    createSendToken(updated, 200, res);
  } catch (error) {
    res.status(400).json({ status: "fail", message: error.message });
  }
};
