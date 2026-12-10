import mongoose from "mongoose";

const passengerSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    age: { type: Number, required: true, min: 1, max: 120 },
    seatNumber: { type: String, required: true, trim: true, uppercase: true },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    pnr: { type: String, required: true, unique: true, uppercase: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    flightId: { type: mongoose.Schema.Types.ObjectId, ref: "Flight", required: true },
    passengers: { type: [passengerSchema], required: true, minlength: 1 },
    selectedSeats: { type: [String], required: true },
    travelClass: {
      type: String,
      enum: ["economy", "business", "first"],
      required: true,
    },
    totalFare: { type: Number, required: true, min: 0 },
    bookingStatus: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "succeeded", "failed", "refunded"],
      default: "pending",
    },
  },
  { timestamps: true }
);

bookingSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Booking", bookingSchema);
