import dns from "dns";

dns.setServers([
  "8.8.8.8",
  "1.1.1.1",
]);

import "dotenv/config";
import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import workerRoutes from "./routes/workerRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(
  cors({
    origin: "*",
    methods: [
      "GET",
      "POST",
      "PUT",
      "DELETE",
      "PATCH",
      "OPTIONS",
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

app.use(express.json());

// ==========================================
// DATABASE
// ==========================================

let dbConnected = false;

const initializeDatabase = async () => {
  if (dbConnected) {
    return;
  }

  try {
    await connectDB();
    dbConnected = true;
  } catch (error) {
    console.error(
      "DATABASE CONNECTION ERROR:",
      error.message
    );

    throw error;
  }
};

// ==========================================
// DATABASE MIDDLEWARE
// ==========================================

app.use(async (req, res, next) => {
  try {
    await initializeDatabase();
    next();
  } catch (error) {
    res.status(500).json({
      message:
        "Database connection failed",
      error: error.message,
    });
  }
});

// ==========================================
// ROUTES
// ==========================================

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/users",
  userRoutes
);

app.use(
  "/api/tickets",
  ticketRoutes
);

app.use(
  "/api/workers",
  workerRoutes
);

app.use(
  "/api/notifications",
  notificationRoutes
);

app.use(
  "/api/reviews",
  reviewRoutes
);

app.use(
  "/api/dashboard",
  dashboardRoutes
);

// ==========================================
// HOME
// ==========================================

app.get("/", (req, res) => {
  res.json({
    message:
      "SupportFlow Backend is Running",
  });
});

// ==========================================
// ERROR HANDLER
// ==========================================

app.use(
  (
    error,
    req,
    res,
    next
  ) => {
    console.error(
      "SERVER ERROR:",
      error
    );

    if (res.headersSent) {
      return next(error);
    }

    res.status(500).json({
      message:
        "Internal server error",
      error:
        error.message,
    });
  }
);

// ==========================================
// LOCAL DEVELOPMENT
// ==========================================

const PORT =
  process.env.PORT || 8000;

if (
  process.env.NODE_ENV !==
  "production"
) {
  app.listen(PORT, () => {
    console.log(
      `SupportFlow Backend running on port ${PORT}`
    );
  });
}

// ==========================================
// VERCEL
// ==========================================

export default app;

