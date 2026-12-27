import { ChatGroq } from "@langchain/groq";
import config from "../../config/config.js";

const model = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: config.GROQ_API_KEY,
    temperature: 0.3,
    maxTokens: 1024,
});

export default model;