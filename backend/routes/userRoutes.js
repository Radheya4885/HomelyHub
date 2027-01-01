import express from "express";

import {
  check,
  forgotPassword,
  getWishlist,
  login,
  logout,
  protect,
  resetPassword,
  signup,
  toggleWishlist,
  updateMe,
  updatePassword,
} from "../controllers/authController.js";
import {writeDescription} from "../controllers/tripController.js"

import { createProperty, getUsersProperties } from "../controllers/propertyController.js";

const router = express.Router();

router.route("/signup").post(signup);
router.route("/login").post(login);
router.route("/logout").get(logout);
router.route("/updateMe").patch(protect, updateMe);
router.route("/updateMyPassword").patch(protect, updatePassword);
router.route("/forgotPassword").post(forgotPassword);
router.route("/resetPassword/:token").patch(resetPassword);
router.route("/me").get(protect, check);
router.route("/generateDescription").post(protect, writeDescription)


router.route("/newAccommodation").post(protect, createProperty);
router.route("/myAccommodation").get(protect, getUsersProperties);
router.route("/wishlist").get(protect, getWishlist);
router.route("/wishlist/:propertyId").post(protect, toggleWishlist);

export { router };
