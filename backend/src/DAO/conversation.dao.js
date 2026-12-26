import Conversation from "../models/conversation.model.js";

export async function createConversation(input){
    return Conversation.create(input)
}

export async function findConversationByIdAndUser(id , userId){
    return Conversation.findOne({_id:id , user:userId})
}

export async function findConversationByUser(userId){
    return Conversation.find({user: userId})
}

export async function findConversationAndDelete(id , userId){
    return Conversation.findOneAndDelete({_id:id , user:userId})
}

export async function findTitleAndUpdate(id , userId , title){
    return Conversation.findOneAndUpdate(
        {
            _id:id,
            user:userId,
        },
        {
            $set:{title}
        },
        {
            new:true,
            runValidators:true
        }
    )
}