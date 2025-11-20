import mongoose from "mongoose";

const memberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  role: {
    type: String,
    enum: ["Admin", "Manager", "Member"],
    default: "Member",
  },
  locked: { type: Boolean, default: false },
});


const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: ["Planning", "Active", "Archived"],
      default: "Planning",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [memberSchema],
   
    
  },
  { timestamps: true }
);

export default mongoose.model("Project", projectSchema);
