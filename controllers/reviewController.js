import Review from "../models/Review.js";
import Ticket from "../models/Ticket.js";
import Notification from "../models/Notification.js";

// ==========================================
// CUSTOMER - ADD REVIEW
// ==========================================

export const createReview = async (req, res) => {
  try {
    const {
      ticket,
      rating,
      comment,
    } = req.body;

    if (!ticket || !rating) {
      return res.status(400).json({
        message:
          "Ticket and rating are required",
      });
    }

    // Check rating
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        message:
          "Rating must be between 1 and 5",
      });
    }

    const existingTicket =
      await Ticket.findOne({
        _id: ticket,
        customer: req.user.id,
      }).populate("worker");

    if (!existingTicket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    // Review only after completion
    if (
      existingTicket.status !==
      "Completed"
    ) {
      return res.status(400).json({
        message:
          "You can review only completed complaints",
      });
    }

    // One review per ticket
    const existingReview =
      await Review.findOne({
        ticket,
      });

    if (existingReview) {
      return res.status(400).json({
        message:
          "Review already submitted for this ticket",
      });
    }

    const review = await Review.create({
      ticket,
      customer: req.user.id,
      worker:
        existingTicket.worker?._id ||
        null,
      rating,
      comment: comment || "",
    });

    res.status(201).json({
      message:
        "Review submitted successfully",
      review,
    });
  } catch (error) {
    console.error(
      "CREATE REVIEW ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// CUSTOMER - GET MY REVIEW
// ==========================================

export const getMyReview = async (
  req,
  res
) => {
  try {
    const review =
      await Review.findOne({
        ticket: req.params.ticketId,
        customer: req.user.id,
      })
        .populate(
          "ticket",
          "ticketNumber title"
        )
        .populate(
          "worker",
          "name category"
        );

    if (!review) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    res.json({
      review,
    });
  } catch (error) {
    console.error(
      "GET REVIEW ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// ADMIN - GET ALL REVIEWS
// ==========================================

export const getAllReviews = async (
  req,
  res
) => {
  try {
    const reviews =
      await Review.find()
        .populate(
          "customer",
          "name email"
        )
        .populate(
          "worker",
          "name email category"
        )
        .populate(
          "ticket",
          "ticketNumber title status"
        )
        .sort({
          createdAt: -1,
        });

    res.json({
      reviews,
    });
  } catch (error) {
    console.error(
      "GET ALL REVIEWS ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
