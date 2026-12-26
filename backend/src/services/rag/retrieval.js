import {getAllChunksByUser,getChunksByUserAndDocuments} from "../../DAO/documentChunk.dao.js";
import { queryEmbedding } from "./embeddings.js";

const cosineSimilarity = (vectorA, vectorB) => {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vectorA.length; i++) {
        dotProduct += vectorA[i] * vectorB[i];
        magnitudeA += vectorA[i] ** 2;
        magnitudeB += vectorB[i] ** 2;
    }
    const denominator = Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB);
    if (denominator === 0) return 0;
    return dotProduct / denominator;
};

export const retrievelRelevantChunks = async (question,userId,topK = 5,selectedDocumentIds = []) => {
    const vector = await queryEmbedding.embedQuery(question);
    const chunks = selectedDocumentIds.length > 0
        ? await getChunksByUserAndDocuments(userId, selectedDocumentIds): await getAllChunksByUser(userId);
    if (!chunks.length) {
        return [];
    }
    const result = chunks.map((chunk) => ({
        content: chunk.content,
        document: chunk.document,
        pageNumber: chunk.pageNumber,
        chunkIndex: chunk.chunkIndex,
        score: cosineSimilarity(vector, chunk.embedding)
    }));

    result.sort((a, b) => b.score - a.score);

    return result.slice(0, topK);
};
