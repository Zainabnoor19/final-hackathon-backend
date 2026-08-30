import Worker from "../models/Worker.js";

// ==========================================
// ADMIN - ADD WORKER
// ==========================================

export const createWorker = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      category,
      isAvailable,
    } = req.body;

    if (!name || !email || !category) {
      return res.status(400).json({
        message:
          "Name, email and category are required",
      });
    }

    const existingWorker =
      await Worker.findOne({ email });

    if (existingWorker) {
      return res.status(400).json({
        message:
          "Worker with this email already exists",
      });
    }

    const worker = await Worker.create({
      name,
      email,
      phone: phone || "",
      category,
      isAvailable:
        isAvailable !== undefined
          ? isAvailable
          : true,
    });

    res.status(201).json({
      message: "Worker added successfully",
      worker,
    });
  } catch (error) {
    console.error(
      "CREATE WORKER ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// ADMIN - GET ALL WORKERS
// ==========================================

export const getAllWorkers = async (
  req,
  res
) => {
  try {
    const workers = await Worker.find().sort({
      createdAt: -1,
    });

    res.json({
      workers,
    });
  } catch (error) {
    console.error(
      "GET WORKERS ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// CUSTOMER - GET AVAILABLE WORKERS
// ==========================================

export const getAvailableWorkers = async (
  req,
  res
) => {
  try {
    const workers = await Worker.find({
      isAvailable: true,
    }).sort({
      name: 1,
    });

    res.json({
      workers,
    });
  } catch (error) {
    console.error(
      "GET AVAILABLE WORKERS ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// ADMIN - UPDATE WORKER
// ==========================================

export const updateWorker = async (
  req,
  res
) => {
  try {
    const worker =
      await Worker.findById(req.params.id);

    if (!worker) {
      return res.status(404).json({
        message: "Worker not found",
      });
    }

    const {
      name,
      email,
      phone,
      category,
      isAvailable,
    } = req.body;

    if (name !== undefined) {
      worker.name = name;
    }

    if (email !== undefined) {
      worker.email = email;
    }

    if (phone !== undefined) {
      worker.phone = phone;
    }

    if (category !== undefined) {
      worker.category = category;
    }

    if (isAvailable !== undefined) {
      worker.isAvailable = isAvailable;
    }

    await worker.save();

    res.json({
      message: "Worker updated successfully",
      worker,
    });
  } catch (error) {
    console.error(
      "UPDATE WORKER ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// ==========================================
// ADMIN - DELETE WORKER
// ==========================================

export const deleteWorker = async (
  req,
  res
) => {
  try {
    const worker =
      await Worker.findById(req.params.id);

    if (!worker) {
      return res.status(404).json({
        message: "Worker not found",
      });
    }

    await Worker.findByIdAndDelete(
      req.params.id
    );

    res.json({
      message: "Worker deleted successfully",
    });
  } catch (error) {
    console.error(
      "DELETE WORKER ERROR:",
      error
    );

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};
