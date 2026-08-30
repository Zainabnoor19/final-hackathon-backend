import Ticket from "../models/Ticket.js";
import Notification from "../models/Notification.js";
import Worker from "../models/Worker.js";

// ==========================================
// GENERATE UNIQUE TICKET NUMBER
// ==========================================

const generateTicketNumber = () => {
  const year = new Date().getFullYear();

  const randomNumber = Math.floor(
    100000 + Math.random() * 900000
  );

  return `SUP-${year}-${randomNumber}`;
};

// ==========================================
// CUSTOMER - CREATE COMPLAINT
// ==========================================

export const createTicket = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      worker,
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message:
          "Title and description are required",
      });
    }

    // Worker is optional while creating
    if (worker) {
      const selectedWorker =
        await Worker.findById(worker);

      if (!selectedWorker) {
        return res.status(404).json({
          message: "Selected worker not found",
        });
      }

      if (!selectedWorker.isAvailable) {
        return res.status(400).json({
          message:
            "Selected worker is not available",
        });
      }
    }

    const ticket = await Ticket.create({
      ticketNumber:
        generateTicketNumber(),

      customer: req.user.id,

      worker: worker || null,

      title,

      description,

      category:
        category || "General",

      priority: "Medium",

      status: "Pending",
    });

    // ==========================================
    // NOTIFY ALL ADMINS
    // ==========================================

    const User =
      (
        await import("../models/User.js")
      ).default;

    const admins = await User.find({
      role: "admin",
    });

    const adminNotifications =
      admins.map((admin) => ({
        user: admin._id,
        ticket: ticket._id,

        message: `New complaint ${ticket.ticketNumber} has been registered.`,

        type: "ticket_created",
      }));

    if (
      adminNotifications.length > 0
    ) {
      await Notification.insertMany(
        adminNotifications
      );
    }

    // ==========================================
    // NOTIFY SELECTED WORKER THROUGH ADMIN
    // ==========================================

    res.status(201).json({
      message:
        "Complaint registered successfully",

      ticket,
    });
  } catch (error) {
    console.error(
      "CREATE TICKET ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// CUSTOMER - GET OWN COMPLAINTS
// ==========================================

export const getMyTickets = async (
  req,
  res
) => {
  try {
    const tickets =
      await Ticket.find({
        customer: req.user.id,
      })
        .populate(
          "worker",
          "name email phone category isAvailable"
        )
        .sort({
          createdAt: -1,
        });

    res.json({
      tickets,
    });
  } catch (error) {
    console.error(
      "GET MY TICKETS ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// ADMIN - GET ALL COMPLAINTS
// ==========================================

export const getAllTickets = async (
  req,
  res
) => {
  try {
    const tickets =
      await Ticket.find()
        .populate(
          "customer",
          "name email"
        )
        .populate(
          "worker",
          "name email phone category isAvailable"
        )
        .sort({
          createdAt: -1,
        });

    res.json({
      tickets,
    });
  } catch (error) {
    console.error(
      "GET ALL TICKETS ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// GET SINGLE TICKET
// ==========================================

export const getTicket = async (
  req,
  res
) => {
  try {
    const ticket =
      await Ticket.findById(
        req.params.id
      )
        .populate(
          "customer",
          "name email"
        )
        .populate(
          "worker",
          "name email phone category isAvailable"
        );

    if (!ticket) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    // Customer can only see own complaint
    if (
      req.user.role === "customer" &&
      ticket.customer._id.toString() !==
        req.user.id
    ) {
      return res.status(403).json({
        message:
          "You can only access your own complaints",
      });
    }

    res.json({
      ticket,
    });
  } catch (error) {
    console.error(
      "GET TICKET ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// CUSTOMER - UPDATE OWN COMPLAINT
// ==========================================

export const updateMyTicket = async (
  req,
  res
) => {
  try {
    const {
      title,
      description,
      category,
      worker,
    } = req.body;

    const ticket =
      await Ticket.findOne({
        _id: req.params.id,
        customer: req.user.id,
      });

    if (!ticket) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    // Completed complaint cannot be changed
    if (
      ticket.status === "Completed"
    ) {
      return res.status(400).json({
        message:
          "Completed complaint cannot be modified",
      });
    }

    // Check worker
    if (worker) {
      const selectedWorker =
        await Worker.findById(worker);

      if (!selectedWorker) {
        return res.status(404).json({
          message:
            "Selected worker not found",
        });
      }

      if (!selectedWorker.isAvailable) {
        return res.status(400).json({
          message:
            "Selected worker is not available",
        });
      }

      ticket.worker = worker;
    }

    if (title !== undefined) {
      ticket.title = title;
    }

    if (
      description !== undefined
    ) {
      ticket.description =
        description;
    }

    if (category !== undefined) {
      ticket.category = category;
    }

    await ticket.save();

    res.json({
      message:
        "Complaint updated successfully",
      ticket,
    });
  } catch (error) {
    console.error(
      "UPDATE MY TICKET ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// CUSTOMER - DELETE OWN COMPLAINT
// ==========================================

export const deleteMyTicket = async (
  req,
  res
) => {
  try {
    const ticket =
      await Ticket.findOne({
        _id: req.params.id,
        customer: req.user.id,
      });

    if (!ticket) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    if (
      ticket.status === "Completed"
    ) {
      return res.status(400).json({
        message:
          "Completed complaint cannot be deleted",
      });
    }

    await Ticket.findByIdAndDelete(
      ticket._id
    );

    await Notification.deleteMany({
      ticket: ticket._id,
    });

    res.json({
      message:
        "Complaint deleted successfully",
    });
  } catch (error) {
    console.error(
      "DELETE MY TICKET ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// ADMIN - UPDATE COMPLAINT
// ==========================================

export const updateTicketByAdmin =
  async (req, res) => {
    try {
      const {
        priority,
        status,
        worker,
        resolutionNote,
      } = req.body;

      const ticket =
        await Ticket.findById(
          req.params.id
        );

      if (!ticket) {
        return res.status(404).json({
          message: "Complaint not found",
        });
      }

      // ==========================================
      // COMPLETED CANNOT GO BACK
      // ==========================================

      if (
        ticket.status === "Completed"
      ) {
        return res.status(400).json({
          message:
            "Completed complaint cannot be moved back to another status",
        });
      }

      const oldPriority =
        ticket.priority;

      const oldStatus =
        ticket.status;

      // ==========================================
      // PRIORITY
      // ==========================================

      if (priority !== undefined) {
        if (
          ![
            "Low",
            "Medium",
            "High",
          ].includes(priority)
        ) {
          return res.status(400).json({
            message:
              "Priority must be Low, Medium or High",
          });
        }

        ticket.priority =
          priority;
      }

      // ==========================================
      // WORKER
      // ==========================================

      if (worker !== undefined) {
        const selectedWorker =
          await Worker.findById(
            worker
          );

        if (!selectedWorker) {
          return res.status(404).json({
            message:
              "Worker not found",
          });
        }

        if (
          !selectedWorker.isAvailable
        ) {
          return res.status(400).json({
            message:
              "Selected worker is not available",
          });
        }

        ticket.worker =
          worker;
      }

      // ==========================================
      // STATUS
      // ==========================================

      if (status !== undefined) {
        const allowedStatuses = [
          "Pending",
          "In Progress",
          "Completed",
        ];

        if (
          !allowedStatuses.includes(
            status
          )
        ) {
          return res.status(400).json({
            message:
              "Invalid status",
          });
        }

        // Resolution note required
        // before completion
        if (
          status === "Completed" &&
          !resolutionNote?.trim()
        ) {
          return res.status(400).json({
            message:
              "Resolution note is required before completing the complaint",
          });
        }

        ticket.status =
          status;
      }

      // ==========================================
      // RESOLUTION NOTE
      // ==========================================

      if (
        resolutionNote !== undefined
      ) {
        ticket.resolutionNote =
          resolutionNote.trim();
      }

      // Completion time
      if (
        status === "Completed"
      ) {
        ticket.completedAt =
          new Date();
      }

      await ticket.save();

      // ==========================================
      // PRIORITY NOTIFICATION
      // ==========================================

      if (
        oldPriority !==
        ticket.priority
      ) {
        await Notification.create({
          user: ticket.customer,
          ticket: ticket._id,

          message: `Priority of ticket ${ticket.ticketNumber} changed from ${oldPriority} to ${ticket.priority}.`,

          type:
            "priority_changed",
        });
      }

      // ==========================================
      // STATUS NOTIFICATION
      // ==========================================

      if (
        oldStatus !==
        ticket.status
      ) {
        await Notification.create({
          user: ticket.customer,
          ticket: ticket._id,

          message: `Status of ticket ${ticket.ticketNumber} changed from ${oldStatus} to ${ticket.status}.`,

          type:
            ticket.status ===
            "Completed"
              ? "ticket_completed"
              : "status_changed",
        });
      }

      res.json({
        message:
          "Complaint updated successfully",
        ticket,
      });
    } catch (error) {
      console.error(
        "ADMIN UPDATE TICKET ERROR:",
        error
      );

      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  };

// ==========================================
// ADMIN - DELETE COMPLAINT
// ==========================================

export const deleteTicketByAdmin =
  async (req, res) => {
    try {
      const ticket =
        await Ticket.findById(
          req.params.id
        );

      if (!ticket) {
        return res.status(404).json({
          message: "Complaint not found",
        });
      }

      await Ticket.findByIdAndDelete(
        ticket._id
      );

      await Notification.deleteMany({
        ticket: ticket._id,
      });

      res.json({
        message:
          "Complaint deleted successfully",
      });
    } catch (error) {
      console.error(
        "ADMIN DELETE TICKET ERROR:",
        error
      );

      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  };

// ==========================================
// DOWNLOAD / PRINT TICKET
// ==========================================

export const downloadTicket = async (
  req,
  res
) => {
  try {
    const ticket =
      await Ticket.findById(
        req.params.id
      )
        .populate(
          "customer",
          "name email"
        )
        .populate(
          "worker",
          "name email phone category"
        );

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    // Customer can download only own ticket
    if (
      req.user.role === "customer" &&
      ticket.customer._id.toString() !==
        req.user.id
    ) {
      return res.status(403).json({
        message:
          "You can only download your own ticket",
      });
    }

    res.json({
      ticket: {
        ticketNumber:
          ticket.ticketNumber,

        title:
          ticket.title,

        description:
          ticket.description,

        category:
          ticket.category,

        priority:
          ticket.priority,

        status:
          ticket.status,

        customer:
          ticket.customer,

        worker:
          ticket.worker,

        resolutionNote:
          ticket.resolutionNote,

        createdAt:
          ticket.createdAt,

        completedAt:
          ticket.completedAt,
      },
    });
  } catch (error) {
    console.error(
      "DOWNLOAD TICKET ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
