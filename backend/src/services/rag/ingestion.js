import fs from "fs/promises";
import { PDFParse } from "pdf-parse";
import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { documentEmbeddings } from "./embeddings.js";
import {createDocumentChunks,deleteChunksByDocument} from "../../DAO/documentChunk.dao.js";
import {updateDocumentStatus} from "../../DAO/document.dao.js";


export const ingestPdf = async (filePath, documentId, userId) => {
    let parser;
    try {
        const buffer = await fs.readFile(filePath);
        parser = new PDFParse({
            data: buffer
        });
        const pdfInfo = await parser.getInfo({
            parsePageInfo: true
        });
        const totalPages = pdfInfo.total;
        if (!totalPages) {
            throw new Error("PDF contains no pages");
        }
        const pageDocuments = [];
        for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
            const pageData = await parser.getText({
                partial: [pageNumber]
            });
            const pageText = pageData.text?.trim();
            if (!pageText) continue;
            pageDocuments.push(
                new Document({
                    pageContent: pageText,
                    metadata: {
                        pageNumber
                    }
                })
            );
        }
        if (!pageDocuments.length) {
            throw new Error("No readable text found in PDF");
        }
        const textSplitter = new RecursiveCharacterTextSplitter({
            chunkSize: 500,
            chunkOverlap: 100
        });
        const chunks = await textSplitter.splitDocuments(pageDocuments);
        if (!chunks.length) {
            throw new Error("No chunks generated from PDF");
        }
        const texts = chunks.map((doc) => doc.pageContent);
        const embeddings = await documentEmbeddings.embedDocuments(texts);
        const chunksData = chunks.map((doc, index) => ({
            document: documentId,
            user: userId,
            content: doc.pageContent,
            embedding: embeddings[index],
            pageNumber: doc.metadata.pageNumber,
            chunkIndex: index
        }));
        await createDocumentChunks(chunksData);
        await updateDocumentStatus(documentId,"completed",chunksData.length);
        return {
            success: true,
            totalPages,
            totalChunks: chunksData.length
        };
    } catch (error) {
        await deleteChunksByDocument(documentId, userId);
        await updateDocumentStatus(
            documentId,
            "failed",
            0
        );
        throw error;
    } finally {

        if (parser) {
            await parser.destroy();
        }
    }
};
