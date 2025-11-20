import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FolderKanban, MessageSquare, Users, BarChart3, Zap, Shield } from "lucide-react";

const Home = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 gradient-hero opacity-10" />
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="inline-block">
              <span className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
                Welcome to the Future of Collaboration
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              Manage Projects.
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> Collaborate </span>
              in Real-Time.
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A powerful platform for teams to organize projects, assign tasks, and communicate seamlessly—all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="shadow-glow">
                <Link to="/dashboard">Get Started</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/projects">View Projects</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Everything You Need</h2>
            <p className="text-xl text-muted-foreground">
              Powerful features to supercharge your team's productivity
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="p-6 space-y-4 transition-smooth hover:shadow-lg">
              <div className="w-12 h-12 rounded-lg gradient-primary flex items-center justify-center">
                <FolderKanban className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold">Project Management</h3>
              <p className="text-muted-foreground">
                Create and organize projects with ease. Assign members, set deadlines, and track progress.
              </p>
            </Card>

            <Card className="p-6 space-y-4 transition-smooth hover:shadow-lg">
              <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold">Real-Time Chat</h3>
              <p className="text-muted-foreground">
                Communicate instantly with your team. Project-based chat rooms keep conversations organized.
              </p>
            </Card>

            <Card className="p-6 space-y-4 transition-smooth hover:shadow-lg">
              <div className="w-12 h-12 rounded-lg bg-accent flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold">Team Collaboration</h3>
              <p className="text-muted-foreground">
                Role-based access control. Assign tasks to team members and track their progress.
              </p>
            </Card>

            <Card className="p-6 space-y-4 transition-smooth hover:shadow-lg">
              <div className="w-12 h-12 rounded-lg bg-success flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold">Analytics Dashboard</h3>
              <p className="text-muted-foreground">
                Visualize project progress with charts and graphs. Make data-driven decisions.
              </p>
            </Card>

            <Card className="p-6 space-y-4 transition-smooth hover:shadow-lg">
              <div className="w-12 h-12 rounded-lg bg-warning flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold">Task Automation</h3>
              <p className="text-muted-foreground">
                Automate repetitive tasks and workflows. Focus on what matters most.
              </p>
            </Card>

            <Card className="p-6 space-y-4 transition-smooth hover:shadow-lg">
              <div className="w-12 h-12 rounded-lg bg-info flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold">Secure & Private</h3>
              <p className="text-muted-foreground">
                Enterprise-grade security with JWT authentication and role-based access control.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <Card className="p-12 gradient-hero text-white text-center space-y-6">
            <h2 className="text-3xl md:text-5xl font-bold">Ready to Get Started?</h2>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Join thousands of teams already using CollabSpace to streamline their workflows.
            </p>
            <Button size="lg" variant="secondary" asChild className="shadow-xl">
              <Link to="/auth">Start Free Trial</Link>
            </Button>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Home;
