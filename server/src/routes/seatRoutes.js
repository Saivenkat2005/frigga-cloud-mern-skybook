import { Router } from "express";
import { releaseReservation, reserve } from "../controllers/seatController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/reserve", requireAuth, reserve);
router.delete("/reserve/:id", requireAuth, releaseReservation);

export default router;
