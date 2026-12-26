import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            trim: true,
            maxLength:120,
            required:true,
            default: "New Conversation"
        },

        lastMessage: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: {
            createdAt: "createdAt",
            updatedAt: "lastUpdate"
        }
    }
);

conversationSchema.index({user:1, lastMessage:-1})

const Conversation = mongoose.model("Conversation", conversationSchema);

export default Conversation;
