import {Router} from "express"
import { sendMessageValidator, validateRequest } from "../validators/conversation.validator.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { deleteMessagesByConversation, getAllConversations, getMessagesByConversation, handleMessage, titleNameChange } from "../controllers/conversation.controller.js";
const Conversationroute = Router()

Conversationroute.post("/" , authMiddleware ,sendMessageValidator , validateRequest , handleMessage)
Conversationroute.get("/",authMiddleware ,getAllConversations)
Conversationroute.get("/messages/:conversationId", authMiddleware ,getMessagesByConversation)
Conversationroute.delete("/:conversationId", authMiddleware , deleteMessagesByConversation)
Conversationroute.patch("/:conversationId", authMiddleware, titleNameChange)
export default Conversationroute;