import express from "express";
import { protect } from "../controllers/authController.js";
import {
  applySmartPrice,
  exportChurnCsv,
  getHostDashboard,
  updateHostCheckinStatus,
  verifyHostBookingPayment,
} from "../controllers/hostController.js";

const router = express.Router();

router.use(protect);

router.route("/dashboard").get(getHostDashboard);
router.route("/export-churn-csv").get(exportChurnCsv);
router.route("/bookings/:bookingId/verify-payment").patch(verifyHostBookingPayment);
router.route("/bookings/:bookingId/checkin-status").patch(updateHostCheckinStatus);
router.route("/listings/:propertyId/apply-price").patch(applySmartPrice);

export { router as hostRouter };
