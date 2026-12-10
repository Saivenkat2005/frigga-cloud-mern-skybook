const appUser = process.env.APP_DB_USER;
const appPassword = process.env.APP_DB_PASSWORD;

if (!appUser || !appPassword) {
  throw new Error("APP_DB_USER and APP_DB_PASSWORD must be configured.");
}

const skybook = db.getSiblingDB(process.env.MONGO_INITDB_DATABASE || "skybook");
skybook.createUser({
  user: appUser,
  pwd: appPassword,
  roles: [{ role: "readWrite", db: skybook.getName() }],
});
