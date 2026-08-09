import { Request, Response } from "express";
import Status from "../../model/status";


class StatusController {
  static createStatus = async (req: Request, res: Response) => {
    try {
      const { content, contentType } = req.body;
      const userId = req.user?._id;
      const file = req.file;

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: "Authentication required",
        });
      }

   let fileData: string | null = null;
let fileName: string | null = null;
let mimeType: string | null = null;

let finalContentType = contentType || "text";

if (file) {
  // Convert uploaded image/video to HEX
  fileData = file.buffer.toString("hex");

  fileName = file.originalname;
  mimeType = file.mimetype;

  if (file.mimetype.startsWith("image/")) {
    finalContentType = "image";
  } else if (file.mimetype.startsWith("video/")) {
    finalContentType = "video";
  } else {
    return res.status(400).json({
      error: "Unsupported file type",
    });
  }
} else if (content?.trim()) {
  finalContentType = "text";
} else {
  return res.status(400).json({
    error: "Content is required for text status",
  });
}

const expireAt = new Date(
  Date.now() + 24 * 60 * 60 * 1000
);

const status = await Status.create({
  user: userId,

  // Only text goes here
  content: content || "",

  // Image/video HEX data
  fileData,
  fileName,
  mimeType,

  contentType: finalContentType,

  expireAt,
});

      const populatedStatus = await Status.findById(status._id).populate("user", "username profileImage").populate("viewers", "username profileImage");
      res.status(201).json({
        success: true,
        message: "Status created successfully",
        status: populatedStatus,
      });
      // if(req.io && req.socketUserMap){
      //   for(const [connectedUserId, socketId] of req.socketUserMap){
      //     if(connectedUserId === userId.toString()){
      //       req.io.to(socketId).emit("newStatus", populatedStatus);
      //     }
      //   }
      // }
      if (req.io && req.socketUserMap) {
  const socketId = req.socketUserMap.get(userId.toString());

  if (socketId) {
    req.io.to(socketId).emit("newStatus", populatedStatus);
  }
}
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        error: "Failed to create status",
      });
    }
  };



  static async getStatuses(req: Request, res: Response) {
    try {
      const userId = req.user?._id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          error: "Authentication required",
        });
      }

      const statuses = await Status.find({
        expireAt: { $gt: new Date() },
        viewers: { $ne: userId },
      })
        .populate("user", "username profileImage")
        .populate("viewers", "username profileImage")
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        statuses,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch statuses",
      });
    }   
}


static async deleteStatus(req: Request, res: Response) {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
      });
    }

    const statusId = req.params.id;

    const status = await Status.findById(statusId);

    if (!status) {
      return res.status(404).json({
        success: false,
        error: "Status not found",
      });
    }

    const userIdString = userId.toString();
    const statusOwnerId = status.user?.toString();

    if (statusOwnerId !== userIdString) {
      return res.status(403).json({
        success: false,
        error: "You are not the owner of this status",
      });
    }

    // await Status.findByIdAndDelete(statusId);
    // if (req.io && req.socketUserMap) {
    //   for (const [connectedUserId, socketId] of req.socketUserMap) {
    //     if (connectedUserId === userId.toString()) {
    //       req.io.to(socketId).emit("statusDeleted", { statusId });
    //     }
    //   }
    // }
    await Status.findByIdAndDelete(statusId);

if (req.io && req.socketUserMap) {
  const statusOwnerSocketId = req.socketUserMap.get(
    userId.toString()
  );

  if (statusOwnerSocketId) {
    req.io.to(statusOwnerSocketId).emit(
      "statusDeleted",
      { statusId }
    );
  }
}

res.status(200).json({
  success: true,
  message: "Status deleted successfully",
});

    res.status(200).json({
      success: true,
      message: "Status deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: "Failed to delete status",
    });
  }
}


static async viewStatus(req: Request, res: Response) {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
      });
    }

    const statusId = req.params.id;

    const status = await Status.findById(statusId);

    if (!status) {
      return res.status(404).json({
        success: false,
        error: "Status not found",
      });
    }

    const userIdString = userId.toString();
    const statusOwnerId = status.user?.toString();

    // Don't add owner as a viewer
    if (statusOwnerId !== userIdString) {
      const alreadyViewed = status.viewers.some(
        (viewerId) => viewerId.toString() === userIdString
      );

      if (!alreadyViewed) {
        status.viewers.push(userId);
        await status.save();
      }
    }

    const updatedStatus = await Status.findById(status._id)
      .populate("user", "username profileImage")
      .populate("viewers", "username profileImage");
      if(req.io && req.socketUserMap){
        const  statusOwnerSocketId = req.socketUserMap.get(status.user?.toString() || "");
        if(statusOwnerSocketId){
       const veiwData = {
        statusId: status._id,
        viewerId: userId,
        totalViewers: updatedStatus?.viewers.length || 0,
        viewers: updatedStatus?.viewers || [],
       } 
        req.io.to(statusOwnerSocketId).emit("statusViewed", veiwData);
        }
      }
    

    return res.status(200).json({
      success: true,
      status: updatedStatus,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      error: "Failed to view status",
    });
  }
}
}

export default StatusController;