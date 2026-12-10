import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler, httpError } from "../utils/asyncHandler.js";

function createToken(user) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    throw httpError(400, "Provide a name, valid email, and password with at least 8 characters.");
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    throw httpError(409, "An account with this email already exists.");
  }

  const user = await User.create({ name: name.trim(), email: normalizedEmail, password });
  res.status(201).json({ token: createToken(user), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw httpError(401, "Email or password is incorrect.");
  }
  res.json({ token: createToken(user), user: publicUser(user) });
});

export const getMe = (req, res) => res.json({ user: publicUser(req.user) });

export const updateProfile = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) {
    throw httpError(400, "Name must be between 2 and 100 characters.");
  }
  req.user.name = name.trim();
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});
