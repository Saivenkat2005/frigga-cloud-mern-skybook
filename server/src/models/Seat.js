import mongoose from "mongoose";

const seatSchema = new mongoose.Schema(
  {
    flightId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Flight",
      required: true,
      index: true,
    },
    seatNumber: { type: String, required: true, trim: true, uppercase: true },
    seatClass: {
      type: String,
      enum: ["economy", "business", "first"],
      required: true,
    },
    status: {
      type: String,
      enum: ["available", "selected", "reserved", "booked"],
      default: "available",
      index: true,
    },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", default: null },
    reservedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    reservationToken: { type: String, default: null, index: true },
    reservedUntil: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

seatSchema.index({ flightId: 1, seatNumber: 1 }, { unique: true });

export default mongoose.model("Seat", seatSchema);
