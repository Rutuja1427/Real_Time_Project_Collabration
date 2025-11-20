import mongoose from "mongoose";


const activitySchema = new mongoose.Schema(
    {
        user: {type : mongoose.Schema.Types.ObjectId, ref : " User" , required: true},
        project: {type : mongoose.Schema.Types.ObjectId, ref: "Project"},
        task: { type : mongoose.Schema.Types.ObjectId, ref:"Task"},
        actionType : { type : String, requird: true},
        message : {type : String},
    },
    {timestamps: true}
);
const Activity = mongoose.model("Activity", activitySchema);
export default Activity;