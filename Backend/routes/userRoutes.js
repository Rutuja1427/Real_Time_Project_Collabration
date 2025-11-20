import express from "express";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
import { getMe, getUserById, getAllUsers, updateUser } from "../controllers/userController.js";

const router = express.Router();

// All routes are protected
router.use(protect);

// Get logged-in user
router.get("/me", getMe);

// Get specific user by ID
router.get("/:id", getUserById);

// Admin-only routes
router.get("/", getAllUsers);
router.patch("/:id",  updateUser);
router.get("/", protect,authorizeRoles("Admin", "Manager"), async (req, res) => {
  try {
    if (req.user.role !== "Admin" && req.user.role !== "Manager") {
      return res.status(403).json({ message: "Only Admins/Managers can view users" });
    }
    const users = await user.find().select("name email role");
    res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: error.message });
  }
});

export default router;
