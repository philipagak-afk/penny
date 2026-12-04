
import express from "express";
import { rateLimit } from "express-rate-limit";

import {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  updateCurrency,
  updateNotificationPreferences,
  changePassword,
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Limit repeated login and registration attempts.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Please try again in 15 minutes.",
  },
});

router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);

router.get("/me", authMiddleware, getMe);
router.put("/profile", authMiddleware, updateProfile);
router.put("/currency", authMiddleware, updateCurrency);
router.put(
  "/notifications",
  authMiddleware,
  updateNotificationPreferences
);
router.put("/change-password", authMiddleware, changePassword);

export default router;
