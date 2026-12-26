import mongoose from "mongoose"

const documentSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
        index:true
    },
    originalName:{
        type:String,
        required:true,
        trim:true
    },
    filePath:{
        type:String,
        required:true
    },
    status: {
    type: String,
    enum: ["processing", "completed", "failed"],
    default: "processing"
    },
    totalChunks:{
        type:Number,
        default:0
    }
},{
    timestamps:true
})

const Document = mongoose.model("Document", documentSchema)

export default Document;