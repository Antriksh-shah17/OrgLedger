import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const auth = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // 🔥 ACCOUNT STATUS CHECK
    if (user.status === "inactive") {
      return res.status(403).json({
        message: "Account is inactive. Contact admin."
      });
    }

    // attach fresh user
    req.user = {
      userId: user._id,
      role: user.role,
      status: user.status
    };

    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};