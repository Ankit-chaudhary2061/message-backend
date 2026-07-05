import dotenv from "dotenv";
dotenv.config();

import connectDB from "./src/controller/connection";
import http from "http";
import app from "./src/app";
import { socketService } from "./src/service/socket-service";
import authRoutes from "./src/Routes/auth-routes";
import chatRoutes from "./src/Routes/chat-route";
import statusRoutes from "./src/Routes/status-route";

const startServer = async () => {
    try {
        const PORT = process.env.PORT || 5000;

        const server = http.createServer(app);
        const io = socketService(server);

        app.use((req: any, res: any, next: any) => {
            req.io = io;
            req.socketUserMap = io.socketUserMap;
            next();
        });

       // Register routes AFTER middleware
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/status", statusRoutes);

await connectDB();

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
    }
};

startServer();