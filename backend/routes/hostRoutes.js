import express from "express";
import { protect } from "../controllers/authController.js";
import {
  applySmartPrice,
  getHostDashboard,
  verifyHostBookingPayment,
} from "../controllers/hostController.js";

const router = express.Router();

router.use(protect);

router.route("/dashboard").get(getHostDashboard);
router.route("/bookings/:bookingId/verify-payment").patch(verifyHostBookingPayment);
router.route("/listings/:propertyId/apply-price").patch(applySmartPrice);

export { router as hostRouter };
