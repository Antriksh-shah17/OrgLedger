import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { logger } from "../config/logger.js";

export const createDefaultAdmin = async () => {
  const adminExists = await User.findOne({ role: "admin" });

  if (!adminExists) {
    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    await User.create({
      name: "Admin",
      email: "admin@test.com",
      password: hashedPassword,
      role: "admin"
    });

    logger.info("Default admin created");
  } else {
    logger.info("Default admin already exists");
  }
};
