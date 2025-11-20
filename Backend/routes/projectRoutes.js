import express from "express";
import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  updateProjectStatus,
  addMemberToProject,
  removeMemberFromProject,
} from "../controllers/projectController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes protected
router.use(protect);

router.route("/")
  .post(createProject)
  .get(getAllProjects);

router.route("/:id")
  .get(getProjectById)
  .patch(updateProject)
  .delete(deleteProject);

router.delete(
  "/:projectId",
  protect,
  authorizeRoles("Admin", "Manager"),
  deleteProject
);



router.post("/:projectId/members", protect, authorizeRoles("Admin", "Manager") ,addMemberToProject);
router.patch("/:id/status", protect,authorizeRoles("Admin", "Manager"), updateProjectStatus);
router.delete(
  "/:projectId/members/:userId",
  protect,
  authorizeRoles("Admin", "Manager"),
  removeMemberFromProject
);


export default router;
