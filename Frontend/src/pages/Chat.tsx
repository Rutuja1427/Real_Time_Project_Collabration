// import { useEffect, useState } from "react";
// import io from "socket.io-client";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Card } from "@/components/ui/card";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { SendHorizonal } from "lucide-react";

// const socket = io("http://localhost:3000", {
//   transports: ["websocket"],
// });

// export default function Chat() {
//   const [projectId, setProjectId] = useState("");
//   const [message, setMessage] = useState("");
//   const [messages, setMessages] = useState<{ sender: string; message: string; timestamp: string }[]>([]);
//   const user = JSON.parse(localStorage.getItem("user") || "{}");

//   // Join a project room
//   const handleJoin = () => {
//     if (!projectId) return;
//     socket.emit("join_room", projectId);
//   };

//   // Send a message
//   const handleSend = () => {
//     if (!message.trim() || !projectId) return;

//     const newMsg = {
//       projectId,
//       sender: user?.name || "Anonymous",
//       message,
//     };

//     socket.emit("send_message", newMsg);
//     setMessages((prev) => [...prev, { sender: "You", message, timestamp: new Date().toISOString() }]);
//     setMessage("");
//   };

//   // Receive messages
//   useEffect(() => {
//     socket.on("receive_message", (data) => {
//       setMessages((prev) => [...prev, data]);
//     });

//     return () => {
//       socket.off("receive_message");
//     };
//   }, []);

//   return (
//     <div className="min-h-screen flex flex-col items-center justify-center p-6">
//       <Card className="w-full max-w-2xl p-6 space-y-4 shadow-md">
//         <h1 className="text-2xl font-bold mb-2">Project Chat</h1>

//         {/* Join Room */}
//         <div className="flex gap-2">
//           <Input
//             placeholder="Enter Project ID to join..."
//             value={projectId}
//             onChange={(e) => setProjectId(e.target.value)}
//           />
//           <Button onClick={handleJoin}>Join</Button>
//         </div>

//         {/* Chat Window */}
//         <ScrollArea className="h-80 border rounded-md p-4 bg-muted/30">
//           {messages.length === 0 ? (
//             <p className="text-muted-foreground text-center mt-10">No messages yet...</p>
//           ) : (
//             messages.map((msg, i) => (
//               <div key={i} className="mb-3">
//                 <p className="font-semibold">{msg.sender}</p>
//                 <p className="text-sm">{msg.message}</p>
//                 <p className="text-xs text-muted-foreground">{new Date(msg.timestamp).toLocaleTimeString()}</p>
//               </div>
//             ))
//           )}
//         </ScrollArea>

//         {/* Send Message */}
//         <div className="flex gap-2">
//           <Input
//             placeholder="Type your message..."
//             value={message}
//             onChange={(e) => setMessage(e.target.value)}
//             onKeyDown={(e) => e.key === "Enter" && handleSend()}
//           />
//           <Button onClick={handleSend}>
//             <SendHorizonal className="w-4 h-4" />
//           </Button>
//         </div>
//       </Card>
//     </div>
//   );
// }
