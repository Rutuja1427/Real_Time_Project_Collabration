import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, FolderKanban, MessageSquare, Bell, User } from "lucide-react";
import { useUser } from "../context/UserContext";
import { useEffect } from "react";

const Navbar = () => {
  const { user, setUser } = useUser();
  const navigate = useNavigate();

  // Keep user context synced with localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("accessToken");
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
  }, [setUser]);

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <FolderKanban className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              CollabSpace
            </span>
          </Link>

          {/* Center Navigation Links */}
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard" className="flex items-center space-x-2">
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
            </Button>

            <Button variant="ghost" size="sm" asChild>
              <Link to="/projects" className="flex items-center space-x-2">
                <FolderKanban className="w-4 h-4" />
                <span>Projects</span>
              </Link>
            </Button>

            {/* <Button variant="ghost" size="sm" asChild>
              <Link to="/chat" className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4" />
                <span>Chat</span>
              </Link>
            </Button> */}

            {/* Show Profile only when logged in */}
           
          </div>

          {/* Right-side icons */}
          <div className="flex items-center space-x-2">
            {/* <Button variant="ghost" size="icon">
              <Bell className="w-5 h-5" />
            </Button> */}
              {user && (
              <Button variant="ghost" size="sm" asChild>
                <Link to="/profile" className="flex items-center space-x-2">
                  <User className="w-5 h-5" />
                  <span>Profile</span>
                </Link>
              </Button>
            )}
            {/* Login Icon (only if user not logged in) */}
            {!user && (
              <Button variant="ghost" size="icon" asChild>
                <Link to="/auth" title="Login or Signup">
                  <User className="w-5 h-5" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
