import User from "../models/User.js";
import bcrypt from "bcryptjs";

export const createDefaultAdmin = async () => {
  const adminExists = await User.findOne({ role: "admin" });

  if (!adminExists) {
    const hashedPassword = await bcrypt.hash("admin123", 10);

    await User.create({
      name: "Admin",
      email: "admin@test.com",
      password: hashedPassword,
      role: "admin"
    });

    console.log("✅ Default admin created");
  } else {
    console.log("ℹ️ Admin already exists");
  }
};