import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { ServerApiVersion } from "mongodb";
import cors from "cors";
import helmet from "helmet";
import path from "path";

// Routes
import authRoutes from "./routes/authRoutes.js";
import recordRoutes from "./routes/recordRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

// Utils & Middlewares
import { createDefaultAdmin } from "./utils/createAdmin.js";
import { apiLimiter } from "./middlewares/rateLimiter.js";
import { errorHandler } from "./middlewares/errorMiddleware.js";
import { requestLogger } from "./middlewares/requestLogger.js";
import { logger } from "./config/logger.js";
import sessionManager from "./utils/sessionManager.js";
import csrfProtection from "./middlewares/csrfProtection.js";
import secretManager from "./config/secrets.js";
import { initializeDatabase } from "./database/init.js";

// Swagger
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger.js";

dotenv.config();

const app = express();

// =====================
// MIDDLEWARES
// =====================
app.use(express.json()); // ✅ only once
app.use(cors());
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "https://cdn.jsdelivr.net"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdn.jsdelivr.net"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'", "https://cdn.jsdelivr.net"]
    }
  }
}));
app.use(requestLogger);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

// Security Middlewares
app.use(sessionManager.tokenBlacklistCheck); // Check for blacklisted tokens
app.use(csrfProtection.csrfToken); // Add CSRF token to responses

// 🚦 Rate limiting
app.use("/api", apiLimiter);

// =====================
// ROUTES
// =====================
app.use("/api/auth", authRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/dashboard", dashboardRoutes); 

// Swagger Docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Frontend UI
app.use("/ui", express.static("public"));
app.get("/ui", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public", "dashboard.html"));
});

// Favicon avoidance (not found is okay but avoid unnecessary console logs)
app.get("/favicon.ico", (req, res) => res.sendStatus(204));


// Test route
app.get("/", (req, res) => {
  res.send("Finance Backend Running 🚀");
});

// =====================
// ERROR HANDLER (LAST)
// =====================
app.use(errorHandler);

// =====================
// DB + SERVER START
// =====================

// Validate secrets before starting
try {
  secretManager.validateSecrets();
  logger.info("Secret validation passed");
} catch (error) {
  logger.error("Secret validation failed", { error: error.message });
  process.exit(1);
}

mongoose.connect(secretManager.getDatabaseURI())
  .then(async () => {
    logger.info("MongoDB connected");

    // Run database migrations
    try {
      await initializeDatabase({
        runMigrations: true,
        runSeeds: false,
        verbose: true
      });
    } catch (error) {
      logger.error("Database initialization failed", { error: error.message });
      process.exit(1);
    }

    await createDefaultAdmin();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      logger.info("Server started", {
        PORT
      });
    });
  })
  .catch((err) => logger.error("MongoDB connection failed", { err }));
