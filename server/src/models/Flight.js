import mongoose from "mongoose";

const seatLayoutSchema = new mongoose.Schema(
  {
    seatClass: {
      type: String,
      enum: ["economy", "business", "first"],
      required: true,
    },
    rows: { type: Number, required: true, min: 1, max: 100 },
    columns: {
      type: [String],
      required: true,
      validate: (columns) => columns.length > 0 && columns.length <= 10,
    },
  },
  { _id: false }
);

const flightSchema = new mongoose.Schema(
  {
    flightNumber: { type: String, required: true, trim: true, uppercase: true },
    airline: { type: String, required: true, trim: true, maxlength: 100 },
    source: {
      city: { type: String, required: true, trim: true },
      airport: { type: String, required: true, trim: true, uppercase: true },
      airportName: { type: String, required: true, trim: true },
    },
    destination: {
      city: { type: String, required: true, trim: true },
      airport: { type: String, required: true, trim: true, uppercase: true },
      airportName: { type: String, required: true, trim: true },
    },
    departureTime: { type: Date, required: true },
    arrivalTime: { type: Date, required: true },
    duration: { type: Number, required: true, min: 1 },
    travelClasses: {
      type: [{ type: String, enum: ["economy", "business", "first"] }],
      required: true,
    },
    fares: {
      economy: { type: Number, min: 0 },
      business: { type: Number, min: 0 },
      first: { type: Number, min: 0 },
    },
    seatLayout: { type: [seatLayoutSchema], required: true },
    totalSeats: { type: Number, required: true, min: 1 },
    availableSeats: { type: Number, required: true, min: 0 },
    inventoryLocked: { type: Boolean, default: false, select: false },
    status: {
      type: String,
      enum: ["scheduled", "delayed", "cancelled", "inactive"],
      default: "scheduled",
    },
  },
  { timestamps: true }
);

flightSchema.index({ status: 1, departureTime: 1, "source.airport": 1, "destination.airport": 1 });
flightSchema.index({ flightNumber: 1, departureTime: 1 }, { unique: true });

export default mongoose.model("Flight", flightSchema);
