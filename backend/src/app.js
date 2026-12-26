
import express from "express";
import morgan from "morgan";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { ErrorHandle } from "./middleware/error.middleware.js";
import testRoute from "./routes/test.route.js";
import Authroute from "./routes/auth.route.js";
import Conversationroute from "./routes/conversation.routes.js";
import DocumentRoute from "./routes/document.routes.js";

const app = express();

app.use(helmet());

const allowedOrigins = [
    "http://localhost:5173",
    "https://chiragkmr320-alt.github.io"
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true
}));

app.use(morgan("dev"));

app.use(express.json());
app.use(cookieParser());

app.use("/api/test", testRoute);
app.use("/api/auth", Authroute);
app.use("/api/conversations", Conversationroute);
app.use("/api/documents", DocumentRoute);

app.use(ErrorHandle);

export default app;
