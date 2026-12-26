
import mongoose from "mongoose";

const documentChunkSchema = new mongoose.Schema(
    {
        document: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Document",
            required: true,
            index: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        content: {
            type: String,
            required: true
        },

        embedding: {
            type: [Number],
            required: true
        },

        pageNumber: {
            type: Number,
            required: true
        },

        chunkIndex: {
            type: Number,
            required: true
        }
    },
    {
        timestamps: true
    }
);

documentChunkSchema.index(
    { document: 1, chunkIndex: 1 },
    { unique: true }
);

const DocumentChunk = mongoose.model("DocumentChunk", documentChunkSchema);

export default DocumentChunk;
