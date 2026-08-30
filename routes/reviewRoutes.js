import express from "express";

import {
  createReview,
  getMyReview,
  getAllReviews,
} from "../controllers/reviewController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Customer submit review
router.post(
  "/",
  authMiddleware,
  createReview
);

// Customer get own review
router.get(
  "/my/:ticketId",
  authMiddleware,
  getMyReview
);

// Admin get all reviews
router.get(
  "/all",
  authMiddleware,
  adminMiddleware,
  getAllReviews
);

export default router;
