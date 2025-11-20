import express from "express";
import {
  createTask,
  getAllTasks,
  getTasksByProject,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/")
  .post(createTask)
  .get(getAllTasks);

router.get("/project/:projectId", getTasksByProject);
router.route("/:id")
  .patch(updateTask)
  .delete(deleteTask);

export default router;
