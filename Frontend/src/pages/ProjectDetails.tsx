import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import io from "socket.io-client";
import axios from "axios";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { SendHorizonal, Users } from "lucide-react";
import { toast } from "sonner";

// ✅ connect socket to your backend
const socket = io("http://localhost:3000", { transports: ["websocket"] });

export default function ProjectDetails() {
  const { id: projectId } = useParams<{ id: string }>();
  const [project, setProject] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const token = localStorage.getItem("accessToken");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  // ✅ Scroll to bottom when new messages appear
  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ✅ Fetch project details
  const fetchProject = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/api/projects/${projectId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setProject(res.data);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load project");
    }
  };

  // ✅ Fetch previous chat messages
  const fetchMessages = async () => {
    try {
      const res = await axios.get(
        `http://localhost:3000/api/chat/${projectId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMessages(res.data);
    } catch (err: any) {
      console.error("Error fetching messages:", err);
      toast.error("Failed to load messages");
    }
  };

  // ✅ Handle sending a message (save + emit)
  const handleSend = async () => {
    if (!message.trim()) return;

    try {
      // Save message in DB
      const res = await axios.post(
        `http://localhost:3000/api/chat/${projectId}`,
        { content: message },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const newMsg = res.data;

      // Emit via socket
      socket.emit("send_message", { projectId, ...newMsg });

      // Update UI instantly
      setMessages((prev) => [...prev, newMsg]);
      setMessage("");
    } catch (err: any) {
      console.error("Error sending message:", err);
      toast.error("Failed to send message");
    }
  };

  // ✅ Join chat room & setup listeners
  useEffect(() => {
    if (!projectId) return;

    fetchProject();
    fetchMessages();

    socket.emit("join_room", projectId);

   const receiveHandler = (data: any) => {
  if (data.sender?._id === user._id) return; // Ignore own message
  setMessages((prev) => [...prev, data]);
};

    socket.on("receive_message", receiveHandler);

    return () => {
      socket.off("receive_message", receiveHandler);
    };
  }, [projectId]);

  if (!project) {
    return (
      <div className="min-h-screen flex justify-center items-center text-muted-foreground">
        Loading project details...
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* ---------- Project Info ---------- */}
        <Card className="p-6 space-y-2">
          <h1 className="text-3xl font-bold">{project.title}</h1>
          <p className="text-muted-foreground">{project.description}</p>

          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline">{project.status}</Badge>
          </div>

          <div className="mt-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Users className="w-4 h-4" /> Members
            </h2>
            <div className="flex flex-wrap gap-2 mt-2">
              {project.members?.length > 0 ? (
                project.members.map((m: any) => (
                  <Badge
                    key={m.user?._id || m._id || `${m.user}-${m.role}`}
                    variant="secondary"
                  >
                    {m.user?.name || m.user?.email || "Unnamed"}
                    
                    
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No members yet</p>
              )}
            </div>
          </div>
        </Card>

        {/* ---------- Chat Section ---------- */}
        <Card className="p-6 space-y-4">
          <h2 className="text-2xl font-semibold mb-2">Project Chat</h2>

          <ScrollArea className="h-80 border rounded-md p-4 bg-muted/30">
            {messages.length === 0 ? (
              <p className="text-center text-muted-foreground mt-10">
                No messages yet...
              </p>
            ) : (
              messages.map((msg, i) => (
                <div
                  key={msg._id || i}
                  className={`mb-3 ${
                    msg.sender?._id === user._id
                      ? "text-right"
                      : "text-left"
                  }`}
                >
                  <p className="font-semibold text-primary">
                    {msg.sender?.name || msg.sender?.email || "User"}
                  </p>
                  <p className="text-sm">{msg.content}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(msg.createdAt).toLocaleTimeString()}
                  </p>
                </div>
              ))
            )}
            <div ref={endOfMessagesRef}></div>
          </ScrollArea>

          <div className="flex gap-2">
            <Input
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <Button onClick={handleSend}>
              <SendHorizonal className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
