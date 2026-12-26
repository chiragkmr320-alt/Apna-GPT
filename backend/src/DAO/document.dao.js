
import Document from "../models/document.model.js";

export async function createDocument(documentData) {
    return await Document.create(documentData);
}

export async function getDocumentById(documentId, userId) {
    return await Document.findOne({
        _id: documentId,
        user: userId
    });
}

export async function getAllDocumentByUser(userId) {
    return await Document.find({
        user: userId
    }).sort({ createdAt: -1 });
}

export async function updateDocumentStatus(documentId, status, totalChunks = 0) {
    return await Document.findByIdAndUpdate(
        documentId,
        {
            $set: {
                status,
                totalChunks
            }
        },
        {
            new: true
        }
    );
}

export async function deleteDocument(documentId, userId) {
    return await Document.findOneAndDelete({
        _id: documentId,
        user: userId
    });
}
