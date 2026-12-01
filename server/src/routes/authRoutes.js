
import express from "express";

import {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  updateCurrency,
  changePassword,
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.get("/me", authMiddleware, getMe);
router.put("/profile", authMiddleware, updateProfile);
router.put("/currency", authMiddleware, updateCurrency);
router.put("/change-password", authMiddleware, changePassword);

export default router;
