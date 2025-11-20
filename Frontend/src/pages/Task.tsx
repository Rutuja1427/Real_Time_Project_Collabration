import { useEffect, useState } from "react";
import axios from "axios";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Loader2,
  Plus,
  ClipboardList,
  User,
  FolderKanban,
  Clock,
  Trash2,
  RefreshCcw,
} from "lucide-react";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";

interface Task {
  _id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate?: string;
  project: { _id: string; title: string };
  assignedTo: { _id: string; name: string; email: string };
}

interface Project {
  _id: string;
  title: string;
  members: { _id: string; name: string; email: string }[];
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("To Do");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [projectId, setProjectId] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = localStorage.getItem("accessToken");
  const [searchParams] = useSearchParams();

  // ✅ Fetch tasks
  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/api/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(res.data);
    } catch (err: any) {
      console.error(err.response?.data || err.message);
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch projects (normalize members)
  const fetchProjects = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/projects", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const normalized = res.data.map((proj: any) => ({
        _id: proj._id,
        title: proj.title,
        members:
          proj.members?.map((m: any) => ({
            _id: m.user?._id || m._id,
            name: m.user?.name || "Unnamed",
            email: m.user?.email || "No email",
          })) || [],
      }));

      setProjects(normalized);
    } catch (err: any) {
      console.error(err.response?.data || err.message);
      toast.error("Failed to load projects");
    }
  };

  useEffect(() => {
    fetchTasks();
    fetchProjects();
  }, []);

  // ✅ Handle ?projectId param (open modal directly)
  useEffect(() => {
  const projectFromURL = searchParams.get("projectId");
  const mode = searchParams.get("open"); // 👈 detect action

  if (projectFromURL) {
    setProjectId(projectFromURL);

    // 👇 Only open modal if URL says open=create
    if (mode === "create") {
      setIsDialogOpen(true);
    }
  }
}, [searchParams]);

  // ✅ Create new task
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post(
        "http://localhost:3000/api/tasks",
        { title, description, status, priority, dueDate, projectId, assignedTo },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Task created successfully!");
      setIsDialogOpen(false);
      setTitle("");
      setDescription("");
      setProjectId("");
      setAssignedTo("");
      fetchTasks();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create task");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ✅ Update status
  const handleStatusChange = async (taskId: string, newStatus: string) => {
    setIsUpdating(true);
    try {
      await axios.patch(
        `http://localhost:3000/api/tasks/${taskId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Status changed to ${newStatus}`);
      fetchTasks();
    } catch {
      toast.error("Failed to update task");
    } finally {
      setIsUpdating(false);
    }
  };

  // ✅ Delete task
  const handleDeleteTask = async (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      await axios.delete(`http://localhost:3000/api/tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Task deleted successfully!");
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    } catch {
      toast.error("Failed to delete task");
    }
  };

  // Utility: colors
  const getStatusColor = (status: string) => {
    switch (status) {
      case "To Do":
        return "bg-gray-100 text-gray-700 border-gray-200";
      case "In Progress":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "Completed":
        return "bg-green-100 text-green-700 border-green-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "text-red-600 font-semibold";
      case "Medium":
        return "text-yellow-600 font-semibold";
      case "Low":
        return "text-green-600 font-semibold";
      default:
        return "";
    }
  };

  // ✅ Handle loading
  if (loading)
    return (
      <div className="min-h-screen flex justify-center items-center">
        <Loader2 className="animate-spin w-6 h-6 mr-2" />
        <p>Loading tasks...</p>
      </div>
    );

  // ✅ UI
  return (
    <div className="min-h-screen p-6">
      <div className="container mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold mb-2">Tasks</h1>
            <p className="text-muted-foreground">
              Manage and track project tasks easily.
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => fetchTasks()}>
              <RefreshCcw className="w-4 h-4 mr-2" /> Refresh
            </Button>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" /> New Task
            </Button>
          </div>
        </div>

        {/* Tasks Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <Card key={task._id} className="p-6 relative group hover:shadow-lg">
                <button
                  className="absolute top-3 right-3 text-gray-400 hover:text-red-600 transition"
                  onClick={() => handleDeleteTask(task._id)}
                >
                  <Trash2 className="w-5 h-5" />
                </button>

                <div className="flex justify-between items-start mb-2">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <ClipboardList className="w-5 h-5 text-primary" />
                  </div>

                  <Select
                    value={task.status}
                    onValueChange={(val) => handleStatusChange(task._id, val)}
                    disabled={isUpdating}
                  >
                    <SelectTrigger className={`w-32 ${getStatusColor(task.status)}`}>
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="To Do">To Do</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <h3 className="text-lg font-semibold mb-1">{task.title}</h3>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                  {task.description}
                </p>

                <div className="text-sm text-muted-foreground space-y-1">
                  <div className="flex items-center gap-1">
                    <FolderKanban className="w-4 h-4" />
                    <span>{task.project?.title}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    <span>{task.assignedTo?.name || "Unassigned"}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : "No due date"}
                    </span>
                  </div>
                  <div className={`mt-1 ${getPriorityColor(task.priority)}`}>
                    Priority: {task.priority}
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <p className="text-center col-span-full text-muted-foreground">
              No tasks available.
            </p>
          )}
        </div>
      </div>

      {/* ✅ Create Task Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create Task</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateTask} className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Select fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="To Do">To Do</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* ✅ Project and Member Dropdowns */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Project</Label>
                <Select value={projectId} onValueChange={setProjectId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((p) => (
                      <SelectItem key={p._id} value={p._id}>
                        {p.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Assign To</Label>
                <Select value={assignedTo} onValueChange={setAssignedTo}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select member" />
                  </SelectTrigger>
                  <SelectContent>
                    {(() => {
                      const project = projects.find(
                        (p) => String(p._id) === String(projectId)
                      );
                      if (!project)
                        return (
                          <div className="p-2 text-sm text-muted-foreground">
                            Select a project first
                          </div>
                        );
                      if (!project.members.length)
                        return (
                          <div className="p-2 text-sm text-muted-foreground">
                            No members available
                          </div>
                        );
                      return project.members.map((m) => (
                        <SelectItem key={m._id} value={m._id}>
                          {m.name} ({m.email})
                        </SelectItem>
                      ));
                    })()}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Due date */}
            <div className="space-y-2">
              <Label>Due Date</Label>
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="animate-spin w-4 h-4 mr-2" />
                ) : (
                  <Plus className="w-4 h-4 mr-2" />
                )}
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
