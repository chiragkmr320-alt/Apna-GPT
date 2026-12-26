import DocumentChunk from "../models/documentChunk.model.js";

export async function createDocumentChunks(chunksData) {
    return await DocumentChunk.insertMany(chunksData);
}

export async function getChunksByDocument(documentId, userId) {
    return await DocumentChunk.find({
        document: documentId,
        user: userId
    }).sort({ chunkIndex: 1 });
}

export async function getAllChunksByUser(userId) {
    return await DocumentChunk.find({
        user: userId
    }).select("content embedding document pageNumber chunkIndex");
}

export async function getChunksByUserAndDocuments(userId, documentIds) {
    return await DocumentChunk.find({
        user: userId,
        document: { $in: documentIds }
    }).select("content embedding document pageNumber chunkIndex");
}

export async function deleteChunksByDocument(documentId, userId) {
    return await DocumentChunk.deleteMany({
        document: documentId,
        user: userId
    });
}