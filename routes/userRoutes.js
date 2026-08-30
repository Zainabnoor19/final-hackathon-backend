import express from "express";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// ==========================================
// USER PROFILE
// ==========================================

router.get(
  "/profile",
  authMiddleware,
  async (req, res) => {
    try {
      const user =
        await User.findById(req.user.id)
          .select("-password");

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      res.json({
        message:
          "Profile accessed successfully",
        user,
      });
    } catch (error) {
      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
);

// ==========================================
// CREATE ADMIN
// TEMPORARY SETUP ROUTE
// ==========================================

router.post(
  "/create-admin",
  async (req, res) => {
    try {
      const {
        name,
        email,
        password,
      } = req.body;

      if (
        !name ||
        !email ||
        !password
      ) {
        return res.status(400).json({
          message:
            "Name, email and password are required",
        });
      }

      const existingUser =
        await User.findOne({
          email,
        });

      if (existingUser) {
        return res.status(400).json({
          message:
            "User with this email already exists",
        });
      }

      const hashedPassword =
        await bcrypt.hash(
          password,
          10
        );

      const admin =
        await User.create({
          name,
          email,
          password: hashedPassword,
          role: "admin",
        });

      res.status(201).json({
        message:
          "Admin created successfully",
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      });
    } catch (error) {
      console.error(
        "CREATE ADMIN ERROR:",
        error
      );

      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
);

// ==========================================
// ADMIN - GET ALL CUSTOMERS
// ==========================================

router.get(
  "/all-customers",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const customers =
        await User.find({
          role: "customer",
        })
          .select("-password")
          .sort({
            createdAt: -1,
          });

      res.json({
        customers,
      });
    } catch (error) {
      console.error(
        "GET ALL CUSTOMERS ERROR:",
        error
      );

      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  }
);


// ==========================================
// ADMIN TEST
// ==========================================

router.get(
  "/admin-test",
  authMiddleware,
  adminMiddleware,
  (req, res) => {
    res.json({
      message:
        "Welcome Admin! You have access to the SupportFlow Admin Panel.",
      user: req.user,
    });
  }
);

export default router;
