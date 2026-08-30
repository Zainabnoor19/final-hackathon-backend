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
// DATABASE
// ==========================================

connectDB();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());

app.use(express.json());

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
// SERVER
// ==========================================

const PORT =
  process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(
    `SupportFlow Backend running on port ${PORT}`
  );
});

