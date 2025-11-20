import Project from "../models/projectModel.js";
import Task from "../models/taskModel.js";

// GET /api/dashboard
export const getDashboardData = async (req, res) => {
  try {
    // 1️⃣ Stats
    const totalProjects = await Project.countDocuments();
    const activeProjects = await Project.countDocuments({ status: "Active" });
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ status: "Completed" });

    const productivity = totalTasks
      ? Math.round((completedTasks / totalTasks) * 100) + "%"
      : "0%";

    const stats = [
      { label: "Total Projects", value: totalProjects, icon: "FolderKanban", color: "text-primary" },
      { label: "Active Projects", value: activeProjects, icon: "Activity", color: "text-success" },
      { label: "Tasks Completed", value: completedTasks, icon: "CheckSquare", color: "text-secondary" },
      { label: "Productivity", value: productivity, icon: "TrendingUp", color: "text-warning" },
    ];

    // 2️⃣ Recent Projects
    const recentProjects = await Project.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("title status members createdAt");

    // 3️⃣ Chart Data (progress per project)
const chartData = await Promise.all(
  recentProjects.map(async (project) => {
    const projectTasks = await Task.find({ project: project._id });

    const completed = projectTasks.filter(
      (t) => t.status?.toLowerCase() === "completed"
    ).length;

    const total = projectTasks.length;

    return {
      project: project.name,
      progress: total ? Math.round((completed / total) * 100) : 0,
      status: project.status,
      members: project.members || [],
    };
  })
);


    // 4️⃣ Members (unique list across recent projects)
    const membersSet = new Set();
    recentProjects.forEach((p) => (p.members || []).forEach((m) => membersSet.add(m)));
    const members = Array.from(membersSet);

    // 5️⃣ Send JSON
    res.json({ stats, recentProjects, chartData, members });
  } catch (error) {
    console.error("Dashboard API error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};
