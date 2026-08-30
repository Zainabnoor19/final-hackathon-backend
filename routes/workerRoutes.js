import express from "express";

import {
  createWorker,
  getAllWorkers,
  getAvailableWorkers,
  updateWorker,
  deleteWorker,
} from "../controllers/workerController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// ==========================================
// CUSTOMER
// ==========================================

// View available workers
router.get(
  "/available",
  authMiddleware,
  getAvailableWorkers
);

// ==========================================
// ADMIN
// ==========================================

// Add worker
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  createWorker
);

// Get all workers
router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getAllWorkers
);

// Update worker
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  updateWorker
);

// Delete worker
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  deleteWorker
);

export default router;
