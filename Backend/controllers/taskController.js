import Task from "../models/taskModel.js";
import Project from "../models/projectModel.js";

/**
 * Create a new task
 * @route POST /api/tasks
 */
export const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, projectId, assignedTo } = req.body;

    if (!projectId) {
      return res.status(400).json({ message: "Project ID is required" });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      project: projectId,
      assignedTo,
      createdBy: req.user._id, // from token middleware
    });

    const populated = await Task.findById(task._id)
      .populate("project", "title")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    res.status(201).json(populated);
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get all tasks (Admin/Manager see all, Members see assigned)
 * @route GET /api/tasks
 */
export const getAllTasks = async (req, res) => {
  try {
    let tasks;
    if (req.user.role === "Admin" || req.user.role === "Manager") {
      tasks = await Task.find()
        .populate("project", "title")
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });
    } else {
      tasks = await Task.find({
        $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
      })
        .populate("project", "title")
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });
    }

    res.status(200).json(tasks);
  } catch (error) {
    console.error("❌ Error fetching tasks:", error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get all tasks for a specific project
 * @route GET /api/tasks/project/:projectId
 */
export const getTasksByProject = async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    console.error("❌ Error fetching project tasks:", error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Update task (status, title, etc.)
 * @route PATCH /api/tasks/:id
 */
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Only Admin, Manager, or the assigned user can update
    if (
      req.user.role !== "Admin" &&
      req.user.role !== "Manager" &&
      !task.assignedTo.equals(req.user._id)
    ) {
      return res.status(403).json({ message: "Not authorized to update this task" });
    }

    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("project", "title")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    res.status(200).json(updated);
  } catch (error) {
    console.error("❌ Error updating task:", error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Delete task
 * @route DELETE /api/tasks/:id
 */
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Only Admin, Manager, or the creator can delete
    if (
      req.user.role !== "Admin" &&
      req.user.role !== "Manager" &&
      !task.createdBy.equals(req.user._id)
    ) {
      return res.status(403).json({ message: "Not authorized to delete this task" });
    }

    await task.deleteOne();
    res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting task:", error);
    res.status(500).json({ message: error.message });
  }
};
