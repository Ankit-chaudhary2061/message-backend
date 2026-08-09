import mongoose from "mongoose";
import { Server, Socket } from "socket.io";

declare module "socket.io" {
  interface Socket {
    userId?: string;
  }
}

export interface IJwtPayload {
  _id: mongoose.Types.ObjectId;
}

declare global {
  namespace Express {
    interface Request {
      user?: IJwtPayload;
      io?: Server;
      socketUserMap?: Map<string, string>;
    }
  }
}