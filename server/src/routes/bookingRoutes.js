import { Router } from "express";
import {
  cancelBooking,
  createBooking,
  getBooking,
  getMyBookings,
} from "../controllers/bookingController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);
router.post("/", createBooking);
router.get("/my", getMyBookings);
router.get("/:id", getBooking);
router.patch("/:id/cancel", cancelBooking);

export default router;
