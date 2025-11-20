import Project from "../models/projectModel.js";
import User from "../models/userModel.js"
import Task from "../models/taskModel.js";
/**
 * @desc Create a new project
 * @route POST /api/projects
 * @access Private (Admin/Manager only)
 */
export const createProject = async (req, res) => {
  try {
    const { title, description, status } = req.body;

    // Role-based restriction
    if (req.user.role !== "Admin" && req.user.role !== "Manager") {
      return res
        .status(403)
        .json({ message: "Only Admins or Managers can create projects" });
    }

    const project = await Project.create({
      title,
      description,
      status: status || "Active",
      createdBy: req.user._id,
      members: [{user: req.user._id , role:"CreateBy"}], // auto-add creator
    });

    // Populate creator info
    const populatedProject = await Project.findById(project._id)
      .populate("createdBy", "name email role")
      .populate("members", "name email role");

    res.status(201).json(populatedProject);
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

const convertMembers = async () => {
  const projects = await Project.find();

  for (let project of projects) {
    project.members = project.members.map(m =>
      typeof m === "string"
        ? { user: m, role: "Owner", locked: true }
        : m
    );

    await project.save();
  }

  console.log("🔥 Old project members converted!");
};

/**
 * @desc Get all projects
 * @route GET /api/projects
 * @access Private (Admin/Manager see all, members see own)
 */
export const getAllProjects = async (req, res) => {
  console.log("🔍 Looking for tasks with projectId:", Project._id);

const test = await Task.find({ project: Project._id });
console.log("👉 Found tasks:", test);
  try {
    let projects = await Project.find(
      req.user.role === "Admin" || req.user.role === "Manager"
        ? {}
        : {
            $or: [
              { createdBy: req.user._id },
              { "members.user": req.user._id }
            ]
          }
    )
      .populate("createdBy", "name email role")
      .populate("members.user", "name email role")
      .sort({ createdAt: -1 })
      .lean();

    // Load tasks and attach counts
    for (let project of projects) {
      const tasks = await Task.find({ project: project._id })
        .populate("assignedTo", "name email")
        .lean();

      project.members = project.members.map((member) => {
        const userId =
          member?.user?._id?.toString() ||
          member?.user?.toString() ||
          member.toString();

        const assignedTasks = tasks.filter(
          (t) => t.assignedTo?._id?.toString() === userId
        );

        return {
          ...member,
          assignedTasks: assignedTasks.length,
          completedTasks: assignedTasks.filter((t) => t.status === "Completed").length,
        };
      });
    }

    res.status(200).json(projects);
  } catch (error) {
    console.error("❌ Error fetching projects:", error);
    res.status(500).json({ message: error.message });
  }
};

// console.log("🔍 Looking for tasks with projectId:", project._id);

// const test = await Task.find({ projectId: project._id });
// console.log("👉 Found tasks:", test);


/**
 * @desc Get a single project by ID
 * @route GET /api/projects/:id
 * @access Private (Only Admin, Manager, or project member)
 */
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("createdBy", "name email role")
      .populate("members.user", "name email role")
      .lean();

    if (!project) return res.status(404).json({ message: "Project not found" });

    // Authorization check
    const allowed =
      ["Admin", "Manager"].includes(req.user.role) ||
      project.createdBy._id.toString() === req.user._id.toString() ||
      project.members.some((m) => m?.user?._id?.toString() === req.user._id.toString());

    if (!allowed)
      return res.status(403).json({ message: "Not authorized to view this project" });

    // Load tasks
    const tasks = await Task.find({ projectId: project._id })
      .populate("assignedTo", "name email")
      .lean();

    project.members = project.members.map((member) => {
      const userId =
        member?.user?._id?.toString() ||
        member?.user?.toString() ||
        member.toString();

      const assignedTasks = tasks.filter(
        (t) => t.assignedTo?._id?.toString() === userId
      );

      return {
        ...member,
        assignedTasks: assignedTasks.length,
        completedTasks: assignedTasks.filter((t) => t.status === "Completed").length,
      };
    });

    res.status(200).json(project);
  } catch (error) {
    console.error("❌ Error fetching project:", error);
    res.status(500).json({ message: error.message });
  }
};




/**
 * @desc Update a project
 * @route PATCH /api/projects/:id
 * @access Private (Admin/Manager or project owner)
 */
export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) return res.status(404).json({ message: "Project not found" });

    // Restrict access
    if (
      req.user.role !== "Admin" &&
      req.user.role !== "Manager" &&
      !project.createdBy.equals(req.user._id)
    ) {
      return res.status(403).json({ message: "Not authorized to edit this project" });
    }

    const updated = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("createdBy", "name email role")
      .populate("members", "name email role");

    res.status(200).json(updated);
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

/**
 * @desc Delete a project
 * @route DELETE /api/projects/:id
 * @access Private (Admin/Manager or project owner)
 */
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) return res.status(404).json({ message: "Project not found" });

    if (
      req.user.role !== "Admin" &&
      req.user.role !== "Manager" &&
      !project.createdBy.equals(req.user._id)
    ) {
      return res.status(403).json({ message: "Not authorized to delete this project" });
    }

    await project.deleteOne();

    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

/**
 * @desc Add a member to a project
 * @route POST /api/projects/:id/members
 * @access Private (Admin/Manager only)
 */


export const addMemberToProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { email } = req.body;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    // ✅ Only Admin or Manager can add members
    if (req.user.role !== "Admin" && req.user.role !== "Manager") {
  return res.status(403).json({ message: "Access denied: Only Admins or Managers can perform this action" });
}

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    // ✅ Prevent duplicates
    const alreadyMember = project.members.some(
      (m) => m.user?.toString() === user._id.toString()
    );
    if (alreadyMember)
      return res.status(400).json({ message: "User already a member" });

    // ✅ Add user properly
    project.members.push({ user: user._id, role: "Member" });
    await project.save();

    res.status(200).json({ message: "Member added successfully", project });
  } catch (error) {
    console.error("❌ Error adding member:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// controllers/projectController.js
export const updateProjectStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const user = req.user;

    // ✅ Only Admin or Manager can update
    if (!["Admin", "Manager"].includes(user.role)) {
      return res.status(403).json({ message: "Not authorized to update status" });
    }

    const validStatuses = ["Active", "Planning", "Archived"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    project.status = status;
    await project.save();

    return res.status(200).json({
      message: `Project status updated to ${status}`,
      project,
    });
  } catch (error) {
    console.error("Error updating project status:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("members.user", "name email role") // populate user info
      .populate("tasks.assignedTo", "name email")  // populate tasks for counts
      .lean();

    // Attach task stats to each member
    const formatted = projects.map(project => {
      const members = project.members.map(member => {
        // Filter tasks assigned to this member
        const assignedTasks = (project.tasks || []).filter(
          t => t.assignedTo && t.assignedTo._id.toString() === member.user._id.toString()
        );

        const completedTasks = assignedTasks.filter(t => t.status === "Completed");

        return {
          ...member,
          assignedTasks: assignedTasks.length,
          completedTasks: completedTasks.length
        };
      });

      return {
        ...project,
        members
      };
    });

    res.status(200).json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch projects", error: error.message });
  }
};

export const removeMemberFromProject = async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    // 🔧 Normalize members (Fix legacy format)
    project.members = project.members.map(m => {
      if (!m) return null;

      // If stored as ObjectId string → convert
      if (typeof m === "string") {
        return { user: m, role: "Member", locked: false };
      }

      // If stored as ObjectId instead of object
      if (m._id && !m.user) {
        return { user: m._id, role: "Member", locked: false };
      }

      return m;
    }).filter(Boolean);


    // 🔒 Prevent deleting locked member (creator)
    const targetMember = project.members.find(m =>
      m?.user?.toString?.() === userId.toString()
    );

    if (targetMember?.locked) {
      return res.status(403).json({ message: "This user cannot be removed from the project." });
    }

    // 🗑 Remove user
    const updatedMembers = project.members.filter(
      m => m?.user?.toString?.() !== userId
    );

    if (updatedMembers.length === project.members.length) {
      return res.status(404).json({ message: "Member not found in this project" });
    }

    project.members = updatedMembers;
    await project.save();

    return res.status(200).json({ message: "Member removed successfully", project });

  } catch (err) {
    console.error("❌ Error removing member:", err);
    res.status(500).json({ message: err.message });
  }
};


