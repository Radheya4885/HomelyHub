import express from "express";
import { protect } from "../controllers/authController.js";
import {
  cancelBooking,
  createOrder,
  getBookingDetails,
  getUserBookings,
  verifyPayment,
} from "../controllers/bookingController.js";

const router = express.Router();

router.use(protect);

router.route("/").get(getUserBookings);
router.route("/create-order").post(createOrder);
router.route("/verify-payment").post(verifyPayment);
router
  .route("/:bookingId")
  .get(getBookingDetails)
  .delete(cancelBooking);

export { router as bookingRouter };
