import Booking from "../models/Booking.js";
import Flight from "../models/Flight.js";
import Payment from "../models/Payment.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const [totalFlights, totalBookings, totalPassengers, confirmedBookings, cancelledBookings, revenue] =
    await Promise.all([
      Flight.countDocuments({ status: { $in: ["scheduled", "delayed"] } }),
      Booking.countDocuments(),
      User.countDocuments({ role: "passenger" }),
      Booking.countDocuments({ bookingStatus: "confirmed" }),
      Booking.countDocuments({ bookingStatus: "cancelled" }),
      Payment.aggregate([
        { $match: { status: "succeeded" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
    ]);

  res.json({
    stats: {
      totalFlights,
      totalBookings,
      totalPassengers,
      confirmedBookings,
      cancelledBookings,
      verifiedRevenue: revenue[0]?.total || 0,
    },
    revenueNote: "Only verified successful payments are included; the demo payment workflow is pending.",
  });
});

export const listBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find()
    .populate("flightId")
    .populate("userId", "name email")
    .sort({ createdAt: -1 })
    .limit(250);
  res.json({ bookings });
});

export const listPassengers = asyncHandler(async (req, res) => {
  const passengers = await User.find({ role: "passenger" })
    .select("name email createdAt")
    .sort({ createdAt: -1 })
    .limit(500);
  res.json({ passengers });
});
