import express from "express";
import {
  deleteProperty,
  getProperties,
  getProperty,
  updateProperty,
} from "../controllers/propertyController.js";
import { optionalProtect, protect } from "../controllers/authController.js";
import {
  createReview,
  deleteReview,
  getReviews,
  updateReview,
} from "../controllers/reviewController.js";

const router = express.Router();

router.route("/").get(getProperties);
router
  .route("/:id")
  .get(getProperty)
  .patch(protect, updateProperty)
  .delete(protect, deleteProperty);

router
  .route("/:id/reviews")
  .get(optionalProtect, getReviews)
  .post(protect, createReview);
router
  .route("/:id/reviews/:reviewId")
  .patch(protect, updateReview)
  .delete(protect, deleteReview);

export { router as propertyRouter };
