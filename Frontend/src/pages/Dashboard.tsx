import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FolderKanban,
  CheckSquare,
  MessageSquare,
  TrendingUp,
  Plus,
  Clock,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

const iconMap = {
  FolderKanban,
  CheckSquare,
  MessageSquare,
  TrendingUp,
};

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    stats: [],
    recentProjects: [],
    chartData: [],
    members: [],
  });

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/dashboard"); // Adjust base URL if needed
        const data = await res.json();
        console.log(data);
        
        setDashboardData(data);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const { stats, recentProjects, chartData } = dashboardData;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="container mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back! Here's the latest project overview.
            </p>
          </div>
          <Button asChild className="shadow-lg">
            <Link to="/projects">
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Link>
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => {
            const Icon = iconMap[stat.icon] || FolderKanban;
            return (
              <Card key={stat.label} className="p-6 transition-smooth hover:shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <Icon className={`w-8 h-8 ${stat.color}`} />
                  <span className="text-3xl font-bold">{stat.value}</span>
                </div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </Card>
            );
          })}
        </div>

        {/* Charts + Recent Projects */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Project Progress Chart */}
          <Card className="p-6 lg:col-span-1">
            <h2 className="text-2xl font-semibold mb-4">Project Progress</h2>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData}>
                  <XAxis dataKey="project" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="progress" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted-foreground">No chart data available.</p>
            )}
          </Card>

          {/* Recent Projects */}
          <Card className="lg:col-span-2 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold">Recent Projects</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/projects">View All</Link>
              </Button>
            </div>
            
            <div className="space-y-4">
              {recentProjects.length > 0 ? (
  recentProjects.map((project) => {
    console.log("🔥 Project in UI:", project); // <-- added debug here

    return (
      <div
        key={project._id}
        className="p-4 rounded-lg border border-border hover:border-primary transition-smooth cursor-pointer"
      >
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-primary">
            {project?.title || "No name found"}
          </h3>

          <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
            {project.status}
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <CheckSquare className="w-4 h-4" />
            {project.members?.length || 0} members
          </span>
          <span className="flex items-center gap-1">
            <FolderKanban className="w-4 h-4" />
            Created {new Date(project.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>
    );
  })
) : (
  <p className="text-sm text-muted-foreground">No recent projects found.</p>
)}

            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
