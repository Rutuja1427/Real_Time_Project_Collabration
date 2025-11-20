import { useEffect, useState } from "react";
import axios from "axios";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export default function Profile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const token = localStorage.getItem("accessToken");
  const navigate = useNavigate();

  // 🚫 Redirect if not logged in
  useEffect(() => {
    if (!token) {
      toast.warning("Please log in to continue");
      navigate("/auth");
    }
  }, [token, navigate]);

  // Fetch user profile
  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/api/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(res.data);
      setName(res.data.name);
      setEmail(res.data.email);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load profile");
      navigate("/auth"); // redirect if token expired or invalid
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchProfile();
  }, []);

  // Update profile
  const handleUpdate = async () => {
    if (!profile) return;
    setIsUpdating(true);
    try {
      await axios.patch(
        `http://localhost:3000/api/users/${profile._id}`,
        { name, email },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Profile updated successfully!");
      fetchProfile();
    } catch (err: any) {
      toast.error("Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  // 🚪 Logout
  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    toast.success("You have been logged out");
    navigate("/auth"); // redirect to login page
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="animate-spin w-6 h-6 mr-2" /> Loading profile...
      </div>
    );
  }

  if (!profile) {
    return <p className="text-center mt-10 text-red-500">Profile not found.</p>;
  }

  return (
    <div className="min-h-screen p-6">
      <Card className="max-w-md mx-auto p-6 space-y-4">
        <h2 className="text-2xl font-bold">My Profile</h2>

        <div className="space-y-2">
          <Label>Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>Email</Label>
          <Input value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label>Role</Label>
          <Input value={profile.role} disabled />
        </div>

        <div className="space-y-2">
          <Label>Joined</Label>
          <Input value={new Date(profile.createdAt).toLocaleDateString()} disabled />
        </div>

        <div className="flex justify-between gap-2 mt-4">
          <Button onClick={handleUpdate} disabled={isUpdating} className="flex-1">
            {isUpdating && <Loader2 className="animate-spin w-4 h-4 mr-2" />}
            Update Profile
          </Button>

          <Button
            variant="destructive"
            onClick={handleLogout}
            className="flex-1 flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Logout
          </Button>
        </div>
      </Card>
    </div>
  );
}
