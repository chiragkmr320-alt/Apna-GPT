import dotenv from "dotenv"
dotenv.config()

const config = {
    PORT:process.env.PORT || 5000,
    MONGO_URL:process.env.MONGO_URL,
    ACCESS_TOKEN_SECRET:process.env.ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET:process.env.REFRESH_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRES_IN:process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    REFRESH_TOKEN_EXPIRES_IN:process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
    EMAIL_USER: process.env.EMAIL_USER,
    EMAIL_PASS: process.env.EMAIL_PASS, 
    GROQ_API_KEY:process.env.GROQ_API_KEY,
    TAVILY_URL:process.env.TAVILY_URL,
    COHERE_API_KEY:process.env.COHERE_API_KEY,
     GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID
}

export default config