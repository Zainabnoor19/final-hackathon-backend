import express from "express";

import {
  createTicket,
  getMyTickets,
  getAllTickets,
  getTicket,
  updateMyTicket,
  deleteMyTicket,
  updateTicketByAdmin,
  deleteTicketByAdmin,
  downloadTicket,
} from "../controllers/ticketController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// ==========================================
// CUSTOMER
// ==========================================

// Register complaint
router.post(
  "/",
  authMiddleware,
  createTicket
);

// Get own complaints
router.get(
  "/my",
  authMiddleware,
  getMyTickets
);

// Update own complaint
router.put(
  "/my/:id",
  authMiddleware,
  updateMyTicket
);

// Delete own complaint
router.delete(
  "/my/:id",
  authMiddleware,
  deleteMyTicket
);

// ==========================================
// ADMIN
// ==========================================

// Get all complaints
router.get(
  "/all",
  authMiddleware,
  adminMiddleware,
  getAllTickets
);

// Update complaint
router.put(
  "/admin/:id",
  authMiddleware,
  adminMiddleware,
  updateTicketByAdmin
);

// Delete complaint
router.delete(
  "/admin/:id",
  authMiddleware,
  adminMiddleware,
  deleteTicketByAdmin
);

// ==========================================
// COMMON
// ==========================================

// ==========================================
// DOWNLOAD TICKET
// ==========================================

router.get(
  "/:id/download",
  authMiddleware,
  downloadTicket
);

// Get one complaint
router.get(
  "/:id",
  authMiddleware,
  getTicket
);

export default router;
