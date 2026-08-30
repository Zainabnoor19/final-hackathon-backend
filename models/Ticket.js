import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    // Unique complaint / order number
    ticketNumber: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },

    // Customer who created the complaint
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Worker selected for this complaint
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Worker",
      default: null,
    },

    // Complaint title
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Complaint description
    description: {
      type: String,
      required: true,
      trim: true,
    },

    // Complaint category
    category: {
      type: String,
      required: true,
      trim: true,
      default: "General",
    },

    // Complaint priority
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },

    // Complaint status
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending",
    },

    // Admin completion note
    resolutionNote: {
      type: String,
      default: "",
      trim: true,
    },

    // Ticket completion date
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Ticket = mongoose.model(
  "Ticket",
  ticketSchema
);

export default Ticket;
