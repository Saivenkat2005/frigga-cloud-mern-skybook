import "./config/env.js";
import app from "./app.js";
import { connectDatabase } from "./config/db.js";

const port = Number(process.env.PORT || 5000);

try {
  await connectDatabase();
  const server = app.listen(port, () => {
    console.log(`SkyBook API listening on http://localhost:${port}`);
  });

  const shutDown = async () => {
    server.close(async () => {
      const mongoose = await import("mongoose");
      await mongoose.default.disconnect();
      process.exit(0);
    });
  };
  process.on("SIGINT", shutDown);
  process.on("SIGTERM", shutDown);
} catch (error) {
  console.error("Could not start SkyBook API:", error.message);
  process.exitCode = 1;
}
