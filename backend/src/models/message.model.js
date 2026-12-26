import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    documentId: {
      type: String,
      required: true,
    },

    originalName: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      default: "application/pdf",
    },
  },
  {
    _id: false,
  }
);

const messageSchema = new mongoose.Schema(
    {
        role: {
            type: String,
            enum: ["user", "assistant", "tool"],
            required: true
        },

        content: {
            type: String,
            required: true,
            trim: true
        },
         attachments: {
      type: [attachmentSchema],
      default: [],
    },

        conversation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Conversation",
            required: true
        }
    },
    {
        timestamps: {
            createdAt: "createdAt",
            updatedAt: false
        }
    }
);

messageSchema.index({conversation:1, createdAt:1})

const Message = mongoose.model("Message", messageSchema);

export default Message;
