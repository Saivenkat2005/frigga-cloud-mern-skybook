import { Router } from "express";
import {
  createFlight,
  deactivateFlight,
  getFlight,
  listFlights,
  searchFlights,
  updateFlight,
} from "../controllers/flightController.js";
import { getSeats } from "../controllers/seatController.js";
import { optionalAuth, requireAdmin, requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/search", searchFlights);
router.get("/", optionalAuth, listFlights);
router.get("/:id/seats", getSeats);
router.get("/:id", getFlight);
router.post("/", requireAuth, requireAdmin, createFlight);
router.put("/:id", requireAuth, requireAdmin, updateFlight);
router.delete("/:id", requireAuth, requireAdmin, deactivateFlight);

export default router;
