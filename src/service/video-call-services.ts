import { Server, Socket } from "socket.io";

const handleVideoCallEvent = (
  socket: Socket,
  io: Server,
  onlineUsers: Map<string, string>
) => {
    // incoming_calls
socket.on(
  "initiate_call",
  ({
    callerId,
    receiverId,
    callType,
    callerInfo,
    callId,
  }) => {

    console.log("🔥 initiate_call received");

    console.log({
      callerId,
      receiverId,
      callType,
      callId,
    });


    const receiverSocketId = onlineUsers.get(receiverId);


    console.log("📌 receiverSocketId:", receiverSocketId);


    if (receiverSocketId) {

      console.log("✅ Sending incoming_call");


      io.to(receiverSocketId).emit(
        "incoming_call",
        {
          callerId,
          callerName: callerInfo.username,
          callerAvatar: callerInfo.profilePicture,
          callId,
          callType,
        }
      );


      console.log("✅ incoming_call emitted to:", receiverSocketId);


    } else {

      console.log("❌ Receiver offline");

      socket.emit(
        "call_failed",
        {
          reason: "User is offline",
        }
      );

    }

  }
);

  // socket.on(
  //   "initiate_call",
  //   ({ callerId, receiverId, callType, callerInfo }) => {
  //     const receiverSocketId = onlineUsers.get(receiverId);

  //     if (receiverSocketId) {
  //       const callId = `${callerId}-${receiverId}-${Date.now()}`;

  //       io.to(receiverSocketId).emit("incoming_call", {
  //         callerId,
  //         callerName: callerInfo.username,
  //         callerAvatar: callerInfo.profilePicture,
  //         callId,
  //         callType,
  //       });
  //     } else {
  //       console.log(`Server: Receiver ${receiverId} is offline`);

  //       socket.emit("call_failed", {
  //         reason: "User is offline",
  //       });
  //     }
  //   }
  // );
// accept_calls
// socket.on(
//   "accept_call",
//   ({ callerId, callId, receiverInfo }) => {

//     console.log("📲 accept_call received");

//     console.log({
//       callerId,
//       callId,
//       receiverInfo
//     });


//     const callerSocketId = onlineUsers.get(callerId);


//     console.log(
//       "📌 callerSocketId:",
//       callerSocketId
//     );


//     if (callerSocketId) {

//       io.to(callerSocketId).emit(
//         "call_accepted",
//         {
//           callId,
//           receiverId: receiverInfo._id,
//           receiverName: receiverInfo.username,
//           receiverAvatar: receiverInfo.profilePicture,
//         }
//       );


//       console.log(
//         "✅ call_accepted emitted"
//       );


//     } else {

//       console.log(
//         `❌ Caller ${callerId} is offline`
//       );


//       socket.emit(
//         "call_failed",
//         {
//           reason: "Caller is offline",
//         }
//       );

//     }

//   }
// );
socket.on(
 "accept_call",
 ({callerId, callId, receiverInfo})=>{

 const callerSocketId = onlineUsers.get(callerId);


 if(callerSocketId){

   io.to(callerSocketId).emit(
     "call_accepted",
     {
       callId,

       receiverId: receiverInfo._id,
       receiverName: receiverInfo.username,
       receiverAvatar: receiverInfo.profilePicture
     }
   );

 }

});

// socket.on(
//   "accept_call",
//   ({ callerId, callId, receiverInfo }) => {
//     const callerSocketId = onlineUsers.get(callerId);

//     if (callerSocketId) {
//       io.to(callerSocketId).emit("call_accepted", {
//         callId,
//         receiverId: receiverInfo._id,
//         receiverName: receiverInfo.username,
//         receiverAvatar: receiverInfo.profilePicture,
//       });
//     } else {
//       console.log(`Server: Caller ${callerId} is offline`);

//       socket.emit("call_failed", {
//         reason: "Caller is offline",
//       });
//     }
//   }
// );


// Reject call
socket.on("reject_call", ({ callerId, callId }) => {
  const callerSocketId = onlineUsers.get(callerId);

  if (callerSocketId) {
    io.to(callerSocketId).emit("call_rejected", {
      callId,
    });
  }
});

// End call
socket.on("end_call", ({ participantId, callId }) => {
  const participantSocketId = onlineUsers.get(participantId);

  if (participantSocketId) {
    io.to(participantSocketId).emit("call_ended", {
      callId,
    });
  }
});
socket.on("webrtc_offer", ({ offer, receiverId, callId }) => {
  console.count("SERVER webrtc_offer");
  console.log("callId:", callId);

  const receiverSocketId = onlineUsers.get(receiverId);

  if (receiverSocketId) {
    console.log("Forwarding offer to:", receiverId);

    io.to(receiverSocketId).emit("webrtc_offer", {
      offer,
      senderId: socket.userId,
      callId,
    });
  }
});

// socket.on("webrtc_offer", ({ offer, receiverId, callId }) => {
//   const receiverSocketId = onlineUsers.get(receiverId);

//   if (receiverSocketId) {
//     io.to(receiverSocketId).emit("webrtc_offer", {
//       offer,
//       senderId: socket.userId,
//       callId,
//     });
//     console.log(`Server:offer forwarded ${receiverId} `);

//   } else {
//     console.log(`Server: Receiver ${receiverId} is offline.`);
    
//     socket.emit("call_failed", {
//       reason: "Receiver is offline",
//       callId,
//     });
//   }
// });
socket.on("webrtc_answer", ({ answer, receiverId, callId }) => {
  const receiverSocketId = onlineUsers.get(receiverId);

  if (receiverSocketId) {
    io.to(receiverSocketId).emit("webrtc_answer", {
      answer,
      senderId: socket.userId,
      callId,
    });
  }
});
socket.on(
  "webrtc_ice_candidate",
  ({ candidate, senderId, receiverId, callId }) => {
    const receiverSocketId = onlineUsers.get(receiverId);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("webrtc_ice_candidate", {
        candidate,
        senderId,
        callId,
      });

      console.log(
        `Server: ICE candidate forwarded to ${receiverId}`
      );
    } else {
      console.log(`Server: Receiver ${receiverId} is offline.`);

      socket.emit("call_failed", {
        reason: "Receiver is offline",
        callId,
      });
    }
  }
);

};

export default handleVideoCallEvent;