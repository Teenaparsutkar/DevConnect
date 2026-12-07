
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth";
import projectRoutes from "./routes/projects";
import { prisma } from "./config/prisma";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);

// Root Route
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Welcome to DevConnect API!",
  });
});

// Health Check
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    data: { status: "Server is running" },
    message: "Health check successful",
  });
});

// Database Check
app.get("/api/db-check", async (_req, res) => {
  try {
    const userCount = await prisma.user.count();

    res.json({
      success: true,
      data: {
        database: "Connected",
        totalUsers: userCount,
      },
      message: "PostgreSQL connection successful!",
    });
  } catch (error) {
    console.error("Database error:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`DevConnect server running at http://localhost:${PORT}`);
});
