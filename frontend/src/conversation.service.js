import api from "../../../services/api"

export async function getAllConversations(){
    const response = await api.get("/conversations")
    return response.data
}
export async function getMessagesByConversation(conversationId) {
    const response = await api.get(
        `/conversations/messages/${conversationId}`
    );
    return response.data;
}
