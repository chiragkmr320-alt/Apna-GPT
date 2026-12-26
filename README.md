# ApnaGPT – AI-Powered Personal Assistant

ApnaGPT is a full-stack AI-powered personal assistant designed to provide an intelligent conversational experience. It combines modern LLM capabilities with Retrieval-Augmented Generation (RAG), web search, document understanding, and long-term memory to deliver contextual and personalized responses.

Users can interact with AI, upload PDF documents, ask questions based on their documents, search the web, and maintain conversation history through a clean and user-friendly interface.

## ✨ Features

### 🤖 AI-Powered Chat
- Interactive AI chatbot with natural language conversations.
- Real-time response generation using Server-Sent Events (SSE).
- Powered by Groq LLM.
- Conversation history stored in MongoDB.
- Create, rename, and delete conversations.

### 📄 Retrieval-Augmented Generation (RAG)
- Upload PDF documents.
- Extract text from uploaded PDFs.
- Split documents into smaller chunks.
- Generate vector embeddings using Cohere.
- Store document chunks and embeddings in MongoDB.
- Retrieve relevant document chunks based on user queries.
- Generate context-aware answers using retrieved document information.
- Ask questions specifically related to uploaded documents.

### 🌐 Web Search Integration
- Integrated web search using Tavily MCP.
- Retrieve relevant information from the web.
- Combine AI capabilities with external information sources.
- Support for web-assisted conversational responses.

### 🧠 Long-Term AI Memory
- Integrated long-term memory capabilities.
- AI can retain and retrieve relevant information across conversations.
- Enables more contextual and personalized interactions.

### 🔍 LangSmith Integration
- Integrated LangSmith for LLM application observability.
- Monitor and trace AI execution workflows.
- Inspect model interactions and execution behavior.
- Helps with debugging and understanding AI application performance.

### 🔐 Authentication & Security
- Email and password authentication.
- Email verification using OTP.
- Google OAuth authentication.
- JWT-based access token authentication.
- Refresh token using secure HTTP-only cookies.
- Protected routes and authenticated API access.
- Password hashing using bcrypt.

### 💬 User Experience
- Modern and responsive user interface.
- Conversation sidebar.
- Document upload and selection.
- Loading and error states.
- Organized chat experience.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Redux Toolkit
- React Router
- Axios
- React Hook Form
- React Markdown

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Bcrypt
- Multer
- Nodemailer

### AI & Generative AI
- LangChain
- LangGraph
- Groq LLM – `openai/gpt-oss-120b`
- Cohere Embeddings – `embed-v5.0-fast`
- Retrieval-Augmented Generation (RAG)
- Tavily MCP
- LangSmith

### Document Processing
- PDF parsing using `pdf-parse`
- Text chunking using `RecursiveCharacterTextSplitter`
- Vector embeddings and similarity-based retrieval

## 🏗️ Project Architecture

```text
ApnaGPT/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── context/
│   │   ├── features/
│   │   ├── routes/
│   │   └── services/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── validators/
│   │   └── utils/
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/apna-gpt.git

cd apna-gpt
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and configure the required environment variables.

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret

GROQ_API_KEY=your_groq_api_key
COHERE_API_KEY=your_cohere_api_key

GOOGLE_CLIENT_ID=your_google_client_id

TAVILY_URL=your_tavily_mcp_url

LANGCHAIN_TRACING_V2=true
LANGCHAIN_API_KEY=your_langsmith_api_key
LANGCHAIN_PROJECT=ApnaGPT
```

Configure any additional environment variables required by your implementation.

Start the backend:

```bash
npm run dev
```

### 3. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Start the frontend:

```bash
npm run dev
```

### 4. Open the Application

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

## 🔑 Required Services & API Keys

To run ApnaGPT locally, configure the following services:

| Service | Purpose |
|---|---|
| MongoDB Atlas | Database |
| Groq | LLM inference |
| Cohere | Text embeddings |
| Tavily | Web search |
| Google Cloud | Google OAuth |
| LangSmith | LLM tracing and observability |

## 🔒 Security Notes

- Never commit `.env` files or API keys.
- Keep access and refresh token secrets private.
- Use secure HTTP-only cookies for refresh tokens.
- Configure production CORS and cookie settings before deployment.
- Use `.env.example` files with placeholder values for setup documentation.

## 🚀 Future Improvements

- Further improvements to AI response quality.
- Enhanced document retrieval and RAG performance.
- Additional AI agent capabilities.
- Improved monitoring and application scalability.

## 👨‍💻 Author

**Your Name**

B.Tech Computer Science & Engineering (Data-Science)

GitHub: [chiragkmr320-alt](https://github.com/YOUR_USERNAME)

---

⭐ If you find this project interesting, consider giving it a star!