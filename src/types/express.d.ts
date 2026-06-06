import mongoose from "mongoose";
import { Server } from "socket.io";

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