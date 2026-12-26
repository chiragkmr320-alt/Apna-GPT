import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";
import { getMyDocuments, removeDocument, uploadDocument } from "../controllers/document.controller.js";

const DocumentRoute = Router()

DocumentRoute.post("/upload", authMiddleware , upload.single("file"), uploadDocument)
DocumentRoute.get("/", authMiddleware, getMyDocuments)
DocumentRoute.delete("/:documentId",authMiddleware,removeDocument)

export default DocumentRoute