import "../config/env.js";
import { connectDatabase } from "../config/db.js";
import Flight from "../models/Flight.js";
import Seat from "../models/Seat.js";
import { getSeatDefinitions } from "../utils/flightInventory.js";

const routes = [
  ["New York", "JFK", "John F. Kennedy International", "Los Angeles", "LAX", "Los Angeles International", "SK101", "Skyways"],
  ["Los Angeles", "LAX", "Los Angeles International", "New York", "JFK", "John F. Kennedy International", "SK102", "Skyways"],
  ["Chicago", "ORD", "O'Hare International", "New York", "JFK", "John F. Kennedy International", "SK203", "Northstar Air"],
  ["New York", "JFK", "John F. Kennedy International", "Chicago", "ORD", "O'Hare International", "SK204", "Northstar Air"],
  ["San Francisco", "SFO", "San Francisco International", "Seattle", "SEA", "Seattle-Tacoma International", "SK305", "Pacific Air"],
  ["Seattle", "SEA", "Seattle-Tacoma International", "San Francisco", "SFO", "San Francisco International", "SK306", "Pacific Air"],
];
const layout = [
  { seatClass: "economy", rows: 15, columns: ["A", "B", "C", "D", "E", "F"] },
  { seatClass: "business", rows: 4, columns: ["A", "C", "D", "F"] },
  { seatClass: "first", rows: 2, columns: ["A", "C", "D", "F"] },
];
const sampleDepartureDays = [2, 3, 5, 7, 10, 14];

await connectDatabase();
const now = new Date();
const definitions = getSeatDefinitions(layout);
for (const dayOffset of sampleDepartureDays) {
  for (let index = 0; index < routes.length; index += 1) {
    const [fromCity, fromCode, fromName, toCity, toCode, toName, flightNumber, airline] = routes[index];
    const departureTime = new Date(now);
    departureTime.setUTCDate(departureTime.getUTCDate() + dayOffset);
    departureTime.setUTCHours(8 + ((index + dayOffset) % 9), 0, 0, 0);
    const arrivalTime = new Date(departureTime.getTime() + (120 + index * 19) * 60000);
    const existing = await Flight.findOne({ flightNumber, departureTime });
    if (existing) continue;

    const flight = await Flight.create({
      flightNumber,
      airline,
      source: { city: fromCity, airport: fromCode, airportName: fromName },
      destination: { city: toCity, airport: toCode, airportName: toName },
      departureTime,
      arrivalTime,
      duration: Math.round((arrivalTime - departureTime) / 60000),
      travelClasses: ["economy", "business", "first"],
      fares: { economy: 149, business: 479, first: 899 },
      seatLayout: layout,
      totalSeats: definitions.length,
      availableSeats: definitions.length,
      status: "scheduled",
    });
    await Seat.insertMany(definitions.map((seat) => ({ ...seat, flightId: flight.id })));
  }
}

console.log("Demo flights and seat inventory are ready.");
process.exit(0);
