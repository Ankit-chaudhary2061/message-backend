import dotenv from "dotenv";
dotenv.config();

import connectDB from "./src/controller/connection";
import http from "http";
import app from "./src/app";
import { socketService } from "./src/service/socket-service";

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

        await connectDB();

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
    }
};

startServer();