
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import model from "./ai/main.service.js";
import { retrievelRelevantChunks } from "./rag/retrieval.js";

export const generateRagResponse = async (
    question,
    userId,
    selectedDocumentIds = []
) => {
    const relevantChunks = await retrievelRelevantChunks(
        question,
        userId,
        4,
        selectedDocumentIds
    );

    if (!relevantChunks.length) {
        return {
            answer: "I couldn't find any relevant information in your uploaded documents.",
            sources: []
        };
    }

    const context = relevantChunks.map((chunk, index) => `
Chunk ${index + 1}:
Page Number: ${chunk.pageNumber}
Content: ${chunk.content}
`).join("\n");

    const systemPrompt = `
You are a helpful AI assistant.
Answer the user's question using only the provided document context.

Rules:
- Do not make up information.
- If the answer is not available in the context, clearly say so.
- Give a clear and accurate answer.
- Mention page numbers when using information from the documents.

Document Context:
${context}
`;

    const messages = [
        new SystemMessage(systemPrompt),
        new HumanMessage(question)
    ];

    const response = await model.invoke(messages);

    // Normalize LangChain response content into a string.
    const answer = typeof response.content === "string"
        ? response.content
        : Array.isArray(response.content)
            ? response.content.map(part =>
                typeof part === "string" ? part : part.text ?? ""
            ).join("")
            : String(response.content ?? "");

    return {
        answer,
        sources: relevantChunks.map(chunk => ({
            document: chunk.document,
            pageNumber: chunk.pageNumber,
            score: chunk.score
        }))
    };
};
