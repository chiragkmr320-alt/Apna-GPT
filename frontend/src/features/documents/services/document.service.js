import api from "../../../services/api.js";

export const uploadDocument = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/documents/upload",  formData);
    return response.data;
};

export const getMyDocuments = async () => {
    const response = await api.get("/documents/");
    return response.data;
};

export const deleteDocument = async (documentId) => {
    const response = await api.delete(`/documents/${documentId}`);
    return response.data;
};
