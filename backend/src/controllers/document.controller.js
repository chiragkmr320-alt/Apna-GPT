
import fs from "fs/promises";

import {createDocument,deleteDocument,getAllDocumentByUser,getDocumentById} from "../DAO/document.dao.js";

import { deleteChunksByDocument } from "../DAO/documentChunk.dao.js";
import { ingestPdf } from "../services/rag/ingestion.js";

export const uploadDocument = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a PDF file"
            });
        }

        const document = await createDocument({
            user: userId,
            originalName: req.file.originalname,
            filePath: req.file.path,
            status: "processing"
        });

        const result = await ingestPdf(
            req.file.path,
            document._id,
            userId
        );

        return res.status(201).json({
            success: true,
            message: "PDF uploaded and processed successfully",
            document: {
                _id: document._id,
                originalName: document.originalName,
                status: "completed",
                totalChunks: result.totalChunks,
                totalPages: result.totalPages
            }
        });

    } catch (error) {
        next(error);
    }
};

export const getMyDocuments = async (req, res, next) => {
    try {
        const userId = req.user.userId;

        const documents = await getAllDocumentByUser(userId);

        return res.status(200).json({
            success: true,
            documents
        });

    } catch (error) {
        next(error);
    }
};

export const removeDocument = async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { documentId } = req.params;

        const document = await getDocumentById(documentId, userId);

        if (!document) {
            return res.status(404).json({
                success: false,
                message: "Document not found"
            });
        }

        await deleteChunksByDocument(documentId, userId);
        await deleteDocument(documentId, userId);

        try {
            await fs.unlink(document.filePath);
        } catch (error) {
            if (error.code !== "ENOENT") {
                throw error;
            }
        }

        return res.status(200).json({
            success: true,
            message: "Document deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};
