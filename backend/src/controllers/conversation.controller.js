import AppError from "../utils/AppError.js";
import { generateTitle } from "../services/ai/ai-title.service.js";
import { createConversation , findConversationAndDelete, findConversationByIdAndUser, findConversationByUser, findTitleAndUpdate } from "../DAO/conversation.dao.js";
import model from "../services/ai/main.service.js";
import { findMessageByConversation , createMessage , deleteLatestAssistantMessage, finddeleteMessageByConversation} from "../DAO/message.dao.js";
import { HumanMessage  , AIMessage , SystemMessage} from "@langchain/core/messages";
import { MCPAdapter } from "@langchain/mcp-adapters";
import { createAgent , AIMessageChunk } from "langchain";
import config from "../config/config.js";
import {setUserConntext , getUserContext } from "../services/ai/memory.tool.js"
import { generateRagResponse } from "../services/rag.service.js";

const adapter = new MCPAdapter({
    servers:{
        tavily:{
            url:config.TAVILY_URL
        }
    }
})




export const handleMessage = async (req, res, next) => {
    const {
        content,
        conversation: conversationId,
        isRegenerate = false,
        selectedDocumentIds = [],
        attachments = []
    } = req.body;

    const user = req.user;
    let conversation = null;

    try {
        // Step 1: Create or find conversation
        if (!conversationId) {
            if (isRegenerate) {
                return next(new AppError(400, "Conversation ID is required"));
            }

            const { title } = await generateTitle(content);

            conversation = await createConversation({
                user: user.userId,
                title
            });
        } else {
            conversation = await findConversationByIdAndUser(
                conversationId,
                user.userId
            );

            if (!conversation) {
                return next(new AppError(404, "Conversation not found"));
            }
        }

        // Step 2: Delete previous AI response during regeneration
        if (isRegenerate) {
            await deleteLatestAssistantMessage(conversation._id);
        }

        // Step 3: Fetch conversation history
        // Step 3: Fetch limited conversation history
const allMessages = await findMessageByConversation(conversation._id);

// Keep only the latest 6 messages
const recentMessages = allMessages.slice(-6);

const message = recentMessages
    .map((msg) => {
        // Limit individual message content
        const content = String(msg.content || "").slice(-1200);

        if (msg.role === "user") {
            return new HumanMessage(content);
        }

        if (msg.role === "assistant") {
            return new AIMessage(content);
        }

        return null;
    })
    .filter(Boolean);

        // Step 4: Prepare attachment metadata
        const selectedIds = new Set(
            Array.isArray(selectedDocumentIds)
                ? selectedDocumentIds.map(String)
                : []
        );

        const messageAttachments = Array.isArray(attachments)
            ? attachments
                .filter(
                    (attachment) =>
                        attachment &&
                        selectedIds.has(String(attachment.documentId)) &&
                        typeof attachment.originalName === "string"
                )
                .map((attachment) => ({
                    documentId: String(attachment.documentId),
                    originalName: attachment.originalName,
                    type: "application/pdf"
                }))
            : [];

        // Step 5: Save user message
        if (!isRegenerate) {
            message.push(new HumanMessage(content));

            await createMessage({
                role: "user",
                content,
                conversation: conversation._id,
                attachments: messageAttachments
            });
        }

        // Step 6: SSE headers
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        res.write(`data: ${JSON.stringify({
            conversationId: conversation.id,
            title: conversation.title
        })}\n\n`);

        // Step 7: RAG or Normal Chat
        if (
            Array.isArray(selectedDocumentIds) &&
            selectedDocumentIds.length > 0
        ) {
            try {
                const ragResponse = await generateRagResponse(
                    content,
                    user.userId,
                    selectedDocumentIds
                );

                await createMessage({
                    role: "assistant",
                    content: ragResponse.answer,
                    conversation: conversation._id
                });

                res.write(`data: ${JSON.stringify({
                    chunk: ragResponse.answer
                })}\n\n`);

                res.write(`data: ${JSON.stringify({
                    sources: ragResponse.sources
                })}\n\n`);

                res.end();
                return;

            } catch (error) {
                console.error("RAG RESPONSE ERROR:", error);

                if (!res.writableEnded) {
                    res.write(`data: ${JSON.stringify({
                        error: "Failed to generate an answer from the selected PDF. Check backend terminal."
                    })}\n\n`);

                    res.end();
                }

                return;
            }
        }

        // Step 8: Normal AI Agent with Tavily and Memory
        const tools = await adapter.listTools();

        const agent = createAgent({
            model,
            tools: [setUserConntext, getUserContext, ...tools]
        });

        const stream = await agent.stream(
            {
                messages: [
                    new SystemMessage(`
                        - Your name is Apna-GPT.
                        - Current Date:- ${new Date().toISOString()}
                    `),
                    ...message
                ]
            },
            {
                streamMode: "messages",
                configurable: {
                    userId: user.userId
                }
            }
        );

        let aiChunk = null;

        for await (const [chunk] of stream) {
            if (chunk instanceof AIMessageChunk) {
                if (aiChunk === null) {
                    aiChunk = chunk;
                } else {
                    aiChunk = aiChunk.concat(chunk);
                }

                res.write(`data: ${JSON.stringify({
                    chunk: chunk.content
                })}\n\n`);
            }
        }

        // Step 9: Save normal AI response
        if (aiChunk?.content) {
            await createMessage({
                role: "assistant",
                content: aiChunk.content,
                conversation: conversation._id
            });
        }

        res.end();

    } catch (error) {
    console.error("HANDLE MESSAGE ERROR:", error);

    const errorMessage =
        error?.message ||
        error?.cause?.message ||
        "";

    const isRateLimit =
        error?.code === "rate_limit_exceeded" ||
        errorMessage.includes("rate_limit_exceeded") ||
        errorMessage.includes("Rate limit reached");

    if (res.headersSent) {
        if (!res.writableEnded) {
            res.write(`data: ${JSON.stringify({
                error: isRateLimit
                    ? "AI request limit reached. Please wait a few seconds and try again."
                    : "Something went wrong while generating the response."
            })}\n\n`);

            res.end();
        }

        return;
    }

    next(error);
}
}


export const getAllConversations = async (req, res) => {
    const user = req.user;
    const conversations = await findConversationByUser(user.userId);
    return res.status(200).json({
        success: true,
        message: "Conversations fetched successfully",
        conversations
    });
};

export const getMessagesByConversation = async(req,res,next)=>{
    try {
        const { conversationId } = req.params;
        const user = req.user;

        const conversation = await findConversationByIdAndUser(conversationId,user.userId);

        if (!conversation) {
            return next(new AppError(404, "Conversation not found"));
        }

        const messages = (await findMessageByConversation(conversation._id)) //.filter(message => message.role !== "tool")

        return res.status(200).json({
            success: true,
            message: "Messages fetched successfully",
            messages
        });

    } catch (error) {
        next(error);
    }
}

export const deleteMessagesByConversation = async(req, res, next)=>{
    try {
        const {conversationId} = req.params;
        const user = req.user;
        const conversation = await findConversationAndDelete(conversationId,user.userId)
        if (!conversation) {
            return next(new AppError(404, "Conversation not found"));
        }
        await finddeleteMessageByConversation(conversationId)
        return res.status(200).json({
            success:true,
            messages:"Conversation deleted successfully"
        })
    } catch (error) {
        next(error)
    }
}

export const titleNameChange = async(req,res,next)=>{
   try {
     const {conversationId } = req.params;
    const {title} = req.body
    const user = req.user;
    if(!title || !title.trim()){
        return next(new AppError(400, "Title is required"));
    }
    const updateConversation = await findTitleAndUpdate(
        conversationId,
        user.userId,
        title.trim()
    )
    if(!updateConversation){
        return next(new AppError(404, "conversation not found"));
    }
    return res.status(200).json({
        success: true,
        message: "Conversation title updated successfully",
        conversation: updateConversation
    })
   } catch (error) {
    next(error)    
   }
}