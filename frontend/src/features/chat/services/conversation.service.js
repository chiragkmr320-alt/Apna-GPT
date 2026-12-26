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

export async function deleteConversation(conversationId){
    const response = await api.delete(`/conversations/${conversationId}`)
    return response.data;
}

export const renameConversation = async (conversationId, title) => {
  const response = await api.patch(`/conversations/${conversationId}`, {
    title,
  });

  return response.data;
};
