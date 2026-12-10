import "../config/env.js";
import { connectDatabase } from "../config/db.js";
import User from "../models/User.js";

const { SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env;
if (!SEED_ADMIN_NAME || !SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD) {
  throw new Error("Set SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, and SEED_ADMIN_PASSWORD in .env.");
}
if (SEED_ADMIN_PASSWORD.length < 12 || SEED_ADMIN_PASSWORD === "ChangeMe-Admin-Only") {
  throw new Error("Choose a unique SEED_ADMIN_PASSWORD of at least 12 characters.");
}

await connectDatabase();
const email = SEED_ADMIN_EMAIL.trim().toLowerCase();
let user = await User.findOne({ email }).select("+password");
if (user) {
  user.name = SEED_ADMIN_NAME;
  user.role = "admin";
  user.password = SEED_ADMIN_PASSWORD;
  await user.save();
} else {
  user = await User.create({
    name: SEED_ADMIN_NAME,
    email,
    password: SEED_ADMIN_PASSWORD,
    role: "admin",
  });
}
console.log(`Administrator account ready for ${user.email}.`);
process.exit(0);
