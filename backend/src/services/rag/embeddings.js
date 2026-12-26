import config from "../../config/config.js"
import {CohereEmbeddings } from "@langchain/cohere"

export const documentEmbeddings = new CohereEmbeddings({
    model:"embed-v5.0-fast",
    apiKey:config.COHERE_API_KEY,
     inputType: "search_document"
})

export const queryEmbedding = new CohereEmbeddings({
    apiKey:config.COHERE_API_KEY,
    model:"embed-v5.0-fast",
    inputType: "search_query"
})