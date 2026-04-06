import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

// Routes
import authRoutes from "./routes/authRoutes.js";
import recordRoutes from "./routes/recordRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js"; // ✅ ADDED

// Utils & Middlewares
import { createDefaultAdmin } from "./utils/createAdmin.js";
import { apiLimiter } from "./middlewares/rateLimiter.js";
import { errorHandler } from "./middlewares/errorMiddleware.js";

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
app.use(helmet());
app.use(morgan("dev"));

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
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected");

    await createDefaultAdmin();

    app.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}`);
    });
  })
  .catch(err => console.log(err));