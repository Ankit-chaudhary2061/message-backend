import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./Routes/auth-routes";
import chatRoutes from "./Routes/chat-route";
import statusRoutes from "./Routes/status-route";

const app = express();

const corsOptions = {
  origin: "http://localhost:3000",
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
};

app.use(cors(corsOptions));


app.use(express.json());
app.use(express.urlencoded({ extended: true })); // ✅ IMPORTANT
app.use(cookieParser());

// Routes
// app.use("/api/auth", authRoutes);
// app.use("/api/chat", chatRoutes);
// app.use("/api/status", statusRoutes);

export default app;