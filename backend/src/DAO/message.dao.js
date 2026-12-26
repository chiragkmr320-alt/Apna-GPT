import Message from "../models/message.model.js";

export async function createMessage(input){
    return Message.create(input)
}

export async function findMessageByConversation(conversationId) {
    return Message.find({conversation: conversationId})
}

export async function deleteLatestAssistantMessage(conversationId) {
    return Message.findOneAndDelete(
        {
            conversation: conversationId,
            role: "assistant"
        },
        {
            sort: { createdAt: -1 }
        }
    );
}

export async function finddeleteMessageByConversation(conversationId){
    return Message.deleteMany({conversation:conversationId})
}