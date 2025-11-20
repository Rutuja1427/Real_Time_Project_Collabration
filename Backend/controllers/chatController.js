import Chat from "../models/messageModel.js";
import Project from "../models/projectModel.js";

export const getMessages = async (req, res) => {
  try {
    const { projectId } = req.params;

    // ✅ Check if project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // ✅ Allow access only if user is part of this project
    const isMember =
      project.createdBy.toString() === req.user._id.toString() ||
      project.members.some(
        (m) => m.user?.toString() === req.user._id.toString()
      );

    if (!isMember && req.user.role !== "Admin" && req.user.role !== "Manager") {
      return res
        .status(403)
        .json({ message: "You are not authorized to view this chat" });
    }

    // ✅ Fetch messages
    const messages = await Chat.find({ project: projectId })
      .populate("sender", "name email role")
      .sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error("❌ Error fetching messages:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { content } = req.body;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const isMember =
      project.createdBy.toString() === req.user._id.toString() ||
      project.members.some(
        (m) => m.user?.toString() === req.user._id.toString()
      );

    if (!isMember && req.user.role !== "Admin" && req.user.role !== "Manager") {
      return res
        .status(403)
        .json({ message: "You are not authorized to send messages" });
    }

    const newMessage = await Chat.create({
      sender: req.user._id,
      project: projectId,
      content,
    });

    const populatedMsg = await newMessage.populate("sender", "name email");

    res.status(201).json(populatedMsg);
  } catch (error) {
    console.error("❌ Error sending message:", error);
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};
