import { useEffect, useState } from "react";
import axios from "axios";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
  Search,
  Plus,
  MoreVertical,
  Users,
  Calendar,
  CheckSquare,
  Loader2,
  UserPlus,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { log } from "console";

// --- 1. INTERFACES ---
interface ProjectMember {
  user: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  role: string;
  assignedTasks?: number;
  completedTasks?: number;
}

interface Project {
  _id: string;
  name: string;
  description: string;
  status: "Active" | "In Progress" | "Planning" | string;
  members: ProjectMember[];
  tasks: { completed: number; total: number };
  dueDate: string;
  color: string;
}

// --- 2. PROJECT CREATION FORM ---
interface ProjectCreateFormProps {
  onSuccess: () => void;
  onClose: () => void;
}

const ProjectCreateForm: React.FC<ProjectCreateFormProps> = ({
  onSuccess,
  onClose,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const token = localStorage.getItem("accessToken");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post(
        "http://localhost:3000/api/projects",
        { title: name, description, status: "Planning" }, // match backend
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Project created successfully!");
      onSuccess();
    } catch (err: any) {
      console.error(err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to create project.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Project Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          disabled={isSubmitting}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          disabled={isSubmitting}
        />
      </div>
      <DialogFooter>
        <Button
          variant="outline"
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4 mr-2" />
          )}{" "}
          Create
        </Button>
      </DialogFooter>
    </form>
  );
};

// --- 3. MAIN PROJECTS COMPONENT ---
export default function Projects() {
  // const token = localStorage.getItem("accessToken");
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );
  const [memberEmail, setMemberEmail] = useState("");
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [users, setUsers] = useState<any>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [isMemberDialogOpen, setIsMemberDialogOpen] = useState(false);
  const [selectedProjectMembers, setSelectedProjectMembers] = useState<any[]>(
    []
  );

  const [user, setUser] = useState<{
    name: string;
    email: string;
    role: string;
  } | null>(null);

  const fetchUser = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("FULL USER RESPONSE:", res.data);
      setUser(res.data);
      console.log("Fetched user:", res.data.role);
    } catch (err: any) {
      console.error("Failed to fetch user:", err.response?.data || err.message);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchUser();
  }, []);

  const canModify = user?.role === "Admin" || user?.role === "Manager";

  console.log("ROLE CHECK UI:", user?.role, "| canModify:", canModify);

  // ✅ Fetch all users (only if Admin or Manager)
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await axios.get("http://localhost:3000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers(res.data);
    } catch (err: any) {
      console.error(err.response?.data || err.message);
      toast.error("Failed to fetch users");
    } finally {
      setLoadingUsers(false);
    }
  };

  //console.log("Role from token:", `"${user?.role}"`);
  // fetch user list whenever dialog opens
  useEffect(() => {
    if (isAddMemberOpen) fetchUsers();
  }, [isAddMemberOpen]);

  const token = localStorage.getItem("accessToken");

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/api/projects", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const transformed: Project[] = res.data.map((p: any) => ({
        _id: p._id,
        name: p.title || "Untitled Project",
        description: p.description || "",
        status: p.status || "Planning",
        members: p.members || [],
        tasks: p.tasks || { completed: 0, total: 10 },
        dueDate: p.dueDate || "N/A",
        color: p.color || "primary",
      }));
      setProjects(transformed);
    } catch (err: any) {
      console.error(err.response?.data || err.message);
      toast.error("Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId || !memberEmail) return;
    setIsAddingMember(true);
    try {
      await axios.post(
        `http://localhost:3000/api/projects/${selectedProjectId}/members`,
        { email: memberEmail }, // backend supports this now
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Member added successfully!");
      setIsAddMemberOpen(false);
      setMemberEmail("");
      fetchProjects();
    } catch (err: any) {
      console.error(err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to add member.");
    } finally {
      setIsAddingMember(false);
    }
  };

  // console.log("ROLE CHECK UI:", user?.role, " | canModify:", canModify);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-700 border-green-200";
      case "Archived":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "Planning":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-500 border-gray-200";
    }
  };

  const filteredProjects = projects.filter(
    (p) =>
      (p.name ?? "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description ?? "").toLowerCase().includes(searchQuery.toLowerCase())
  );
  const handleStatusUpdate = async (projectId: string, newStatus: string) => {
    try {
      await axios.patch(
        `http://localhost:3000/api/projects/${projectId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Status updated to ${newStatus}`);
      fetchProjects();
    } catch (err: any) {
      console.error(err.response?.data || err.message);
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };
  const handleDeleteProject = async (projectId: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      await axios.delete(`http://localhost:3000/api/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Project deleted");
      fetchProjects();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete");
    }
  };
  const handleRemoveMember = async (projectId: string, userId: string) => {
    try {
      await axios.delete(
        `http://localhost:3000/api/projects/${projectId}/members/${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Member removed successfully");

      // 🔥 Update UI immediately without refresh
      setSelectedProjectMembers((prev) =>
        prev.filter((member) => member?.user?._id !== userId)
      );

      // 🔄 Optional: Also update main project list
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to remove member");
    }
  };

  if (loading)
    return (
      <div className="min-h-screen p-6 flex justify-center items-center">
        <p className="text-xl text-muted-foreground">
          <Loader2 className="w-6 h-6 inline mr-2 animate-spin" />
          Loading projects...
        </p>
      </div>
    );
  //   const canModify = !loadingUsers && ["Admin", "Manager"].includes(user?.role);

  // console.log("ROLE CHECK UI:", user?.role, "| canModify:", canModify);

  return (
    <div className="min-h-screen p-6">
      <div className="container mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">Projects</h1>
            <p className="text-muted-foreground">
              Manage and track all your team projects
            </p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Create Project
          </Button>
        </div>

        {/* Search */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.length > 0 ? (
            filteredProjects.map((project) => {
              const total = project.tasks.total || 1;
              const progress = Math.round(
                (project.tasks.completed / total) * 100
              );
              return (
                <Card key={project._id} className="p-6 group hover:shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
                      <CheckSquare className="w-6 h-6 text-white" />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setSelectedProjectId(project._id);
                        setIsAddMemberOpen(true);
                      }}
                    >
                      <UserPlus className="w-4 h-4" />
                    </Button>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{project.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {project.description}
                  </p>

                  <div className="space-y-2 text-sm text-muted-foreground mb-4">
                    <div
                      className="flex items-center gap-2 cursor-pointer hover:text-blue-500"
                      onClick={() => {
                        setSelectedProjectId(project._id);
                        setSelectedProjectMembers(project.members); // reset before fetching});
                        setIsMemberDialogOpen(true);
                      }}
                    >
                      <Users className="w-4 h-4" />
                      <span>{project.members.length} members</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-4">
                    {/* Status Dropdown */}
                    {canModify ? (
                      <Select
                        value={project.status}
                        onValueChange={(value) =>
                          handleStatusUpdate(project._id, value)
                        }
                      >
                        <SelectTrigger
                          className={`w-[140px] h-[44px] text-sm font-medium px-3 rounded-lg border 
      ${getStatusColor(project.status)} cursor-pointer`}
                        >
                          <SelectValue />
                        </SelectTrigger>

                        <SelectContent>
                          <SelectItem value="Planning">Planning</SelectItem>
                          <SelectItem value="Active">Active</SelectItem>
                          <SelectItem value="Archived">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div
                        className={`w-[140px] h-[44px] flex items-center justify-center text-sm font-medium rounded-lg border
    ${getStatusColor(project.status)} cursor-not-allowed`}
                      >
                        {project.status}
                      </div>
                    )}

                    {/* Chat Button */}
                    <Button
                      variant="outline"
                      className="h-[44px] px-5 rounded-lg text-sm font-medium"
                      asChild
                    >
                      <Link to={`/projects/${project._id}`}>Chat</Link>
                    </Button>

                    {/* Add Task */}
                    <Button
                      className="h-[44px] px-6 rounded-lg text-sm font-medium"
                      onClick={() =>
                        (window.location.href = `/tasks?projectId=${project._id}&open=view`)
                      }
                    >
                      View Task
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleDeleteProject(project._id)}
                      className="rounded-lg"
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              );
            })
          ) : (
            <p className="text-center col-span-full text-muted-foreground">
              No projects available.
            </p>
          )}
        </div>
      </div>

      {/* --- CREATE PROJECT DIALOG --- */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
          </DialogHeader>
          <ProjectCreateForm
            onSuccess={() => {
              setIsCreateModalOpen(false);
              fetchProjects();
            }}
            onClose={() => setIsCreateModalOpen(false)}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={isMemberDialogOpen} onOpenChange={setIsMemberDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              Project Members
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              View and manage users assigned to this project.
            </p>
          </DialogHeader>

          {!selectedProjectMembers || selectedProjectMembers.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              No members assigned yet.
            </div>
          ) : (
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {selectedProjectMembers.map((member) => {
                const user = member?.user;
                return (
                  <div
                    key={user?._id}
                    className="flex items-center justify-between p-3 border rounded-md bg-card hover:bg-secondary/50 transition"
                  >
                    {/* Member Details */}
                    <div className="flex flex-col">
                      <span className="font-medium text-[15px]">
                        {user?.name || "Unknown User"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {user?.email || "Unknown email"}
                      </span>

                      {/* Task Summary */}
                      <span className="text-xs mt-2 text-muted-foreground">
                        Assigned: {member?.assignedTasks ?? 0} • Completed:{" "}
                        {member?.completedTasks ?? 0}
                      </span>
                    </div>

                    {/* Action */}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() =>
                        handleRemoveMember(
                          selectedProjectId!,
                          member?.user?._id
                        )
                      }
                    >
                      Remove
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          <DialogFooter className="pt-4">
            <Button
              variant="outline"
              onClick={() => setIsMemberDialogOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* --- ADD MEMBER DIALOG --- */}
      {/* --- ADD MEMBER DIALOG --- */}
      <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Add Member to Project</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleAddMember} className="space-y-4">
            {/* User selection */}
            <div className="space-y-2">
              <Label>Select a User</Label>
              {loadingUsers ? (
                <div className="flex items-center justify-center py-4 text-muted-foreground">
                  <Loader2 className="animate-spin w-5 h-5 mr-2" /> Loading
                  users...
                </div>
              ) : (
                <select
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  className="w-full border rounded-md p-2"
                  required
                >
                  <option value="">Select a user...</option>
                  {users.map((user) => (
                    <option key={user._id} value={user.email}>
                      {user.name} ({user.email}) — {user.role}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsAddMemberOpen(false)}
                disabled={isAddingMember}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isAddingMember || !memberEmail}>
                {isAddingMember ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <UserPlus className="w-4 h-4 mr-2" />
                )}
                Add
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
