import mongoose, {Schema} from "mongoose";
import { AvailableTaskStatus, AvailableUserRole, TaskStatusEnum, UserRolesEnum } from "../utils/constants.js";

const taskSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: String,
    project: {
        type: Schema.Types.ObjectId,
        ref: "Project",
        required: true,
    },
    assignedTo: {
        type: Schema.Types.ObjectId,
        ref: "Project"
    },
    assignedBy: {
        type: Schema.Types.ObjectId,
        ref: "Project"
    },
    status: {
        type: String,
        enum: AvailableTaskStatus,
        default: TaskStatusEnum.TODO
    },
    attachments: {
        type:[{
            url: String,
            mimetype: String,
            size: Number
        }],
        default: []
    }
  }, 
 {timestamps: true},
);
export const Task = mongoose.model("Task", taskSchema);