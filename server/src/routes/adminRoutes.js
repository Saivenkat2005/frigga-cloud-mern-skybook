import { Router } from "express";
import {
  getDashboard,
  listBookings,
  listPassengers,
} from "../controllers/adminController.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireAdmin);
router.get("/dashboard", getDashboard);
router.get("/bookings", listBookings);
router.get("/passengers", listPassengers);

export default router;
