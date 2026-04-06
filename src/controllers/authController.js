import { registerUser, loginUser, logoutUser, changePassword, getUserSessions, logoutSession } from "../services/authService.js";
import { logger } from "../config/logger.js";

export const register = async (req, res) => {
  try {
    logger.info("User registration attempt", { email: req.body.email });
    const user = await registerUser(req.body);
    logger.info("User registered successfully", { userId: user._id, email: user.email });
    res.status(201).json(user);
  } catch (err) {
    logger.error("User registration failed", { 
      email: req.body.email,
      error: err.message 
    });
    res.status(400).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    logger.info("User login attempt", { email: req.body.email });
    const result = await loginUser(
      req.body.email,
      req.body.password,
      req.ip,
      req.get('User-Agent')
    );
    logger.info("User logged in successfully", { userId: result.user._id, email: result.user.email });
    res.json(result);
  } catch (err) {
    logger.warn("User login failed", { 
      email: req.body.email,
      error: err.message,
      ip: req.ip
    });
    res.status(401).json({ message: err.message });
  }
};

// Logout controller
export const logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const sessionId = req.headers['x-session-id'];

    const result = await logoutUser(req.user.userId, token, sessionId);

    logger.info("User logged out", { userId: req.user.userId });
    res.json(result);
  } catch (err) {
    logger.error("Logout failed", {
      userId: req.user?.userId,
      error: err.message
    });
    res.status(500).json({ message: "Logout failed" });
  }
};

// Change password controller
export const changeUserPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const result = await changePassword(req.user.userId, currentPassword, newPassword);

    logger.info("Password changed", { userId: req.user.userId });
    res.json(result);
  } catch (err) {
    logger.error("Password change failed", {
      userId: req.user?.userId,
      error: err.message
    });
    res.status(400).json({ message: err.message });
  }
};

// Get user sessions controller
export const getSessions = async (req, res) => {
  try {
    const sessions = await getUserSessions(req.user.userId);

    res.json({ sessions });
  } catch (err) {
    logger.error("Get sessions failed", {
      userId: req.user?.userId,
      error: err.message
    });
    res.status(500).json({ message: "Failed to get sessions" });
  }
};

// Logout specific session controller
export const terminateSession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const result = await logoutSession(req.user.userId, sessionId);

    logger.info("Session terminated", { userId: req.user.userId, sessionId });
    res.json(result);
  } catch (err) {
    logger.error("Session termination failed", {
      userId: req.user?.userId,
      sessionId: req.params?.sessionId,
      error: err.message
    });
    res.status(400).json({ message: err.message });
  }
};