import Ticket from "../models/Ticket.js";
import User from "../models/User.js";
import Worker from "../models/Worker.js";
import Review from "../models/Review.js";

// ==========================================
// ADMIN DASHBOARD STATISTICS
// ==========================================

export const getDashboardStats = async (
  req,
  res
) => {
  try {
    const totalCustomers =
      await User.countDocuments({
        role: "customer",
      });

    const totalComplaints =
      await Ticket.countDocuments();

    const pendingComplaints =
      await Ticket.countDocuments({
        status: "Pending",
      });

    const inProgressComplaints =
      await Ticket.countDocuments({
        status: "In Progress",
      });

    const completedComplaints =
      await Ticket.countDocuments({
        status: "Completed",
      });

    const highPriority =
      await Ticket.countDocuments({
        priority: "High",
      });

    const mediumPriority =
      await Ticket.countDocuments({
        priority: "Medium",
      });

    const lowPriority =
      await Ticket.countDocuments({
        priority: "Low",
      });

    const totalWorkers =
      await Worker.countDocuments();

    const availableWorkers =
      await Worker.countDocuments({
        isAvailable: true,
      });

    const totalReviews =
      await Review.countDocuments();

    res.json({
      stats: {
        totalCustomers,
        totalComplaints,

        pendingComplaints,
        inProgressComplaints,
        completedComplaints,

        highPriority,
        mediumPriority,
        lowPriority,

        totalWorkers,
        availableWorkers,

        totalReviews,
      },
    });
  } catch (error) {
    console.error(
      "DASHBOARD STATS ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
