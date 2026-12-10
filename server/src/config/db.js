import mongoose from "mongoose";

export async function connectDatabase(uri = process.env.MONGODB_URI) {
  const database = process.env.MONGO_DATABASE || "skybook";
  const username = encodeURIComponent(process.env.APP_DB_USER || "APP_DB_USER");
  const password = encodeURIComponent(process.env.APP_DB_PASSWORD || "APP_DB_PASSWORD");
  const resolvedUri = (uri || `mongodb://${username}:${password}@localhost:27017/${database}?authSource=${database}`)
    .replaceAll("${APP_DB_USER}", username)
    .replaceAll("${APP_DB_PASSWORD}", password)
    .replaceAll("${MONGO_DATABASE}", database);

  await mongoose.connect(resolvedUri, {
    serverSelectionTimeoutMS: 10000,
  });
  return mongoose.connection;
}
