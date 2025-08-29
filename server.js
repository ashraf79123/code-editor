import dotenv from "dotenv";
dotenv.config();
import ACTIONS from "./src/Actions.js";

import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();

// HTTP server create kiya
const httpServer = createServer(app);

// Socket.IO ko attach kiya
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const userSocketMap = {};

const getAllConnectedClients = (roomId) => {
  return Array.from(io.sockets.adapter.rooms.get(roomId) || []).map(
    (socketId) => {
      return {
        socketId,
        username: userSocketMap[socketId],
      };
    }
  );
};

// Socket.IO connection event
// Socket.IO connection event
io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

socket.on(ACTIONS.JOIN, ({ roomId, username }) => {
  userSocketMap[socket.id] = username;
  socket.join(roomId);

  const clients = getAllConnectedClients(roomId);

  // Sirf naya user ko clients list bhejo
  io.to(socket.id).emit(ACTIONS.JOINED, {
    clients,
    username,
    socketId: socket.id,
  });

  // Baaki sab ko notify karo ki naya banda aaya hai
  socket.in(roomId).emit(ACTIONS.JOINED, {
    clients,
    username,
    socketId: socket.id,
  });
});


  // 🔥 Editor code sync listeners
  socket.on(ACTIONS.CODE_CHANGE, ({ roomId, code }) => {
    // baaki users ko update bhejna
    socket.in(roomId).emit(ACTIONS.CODE_CHANGE, { code });
  });

  socket.on(ACTIONS.SYNC_CODE, ({ socketId, code }) => {
    // ek naya user jab join kare to usko pura code bhejna
    io.to(socketId).emit(ACTIONS.CODE_CHANGE, { code });
  });

  socket.on("disconnecting", () => {
    const rooms = [...socket.rooms];
    rooms.forEach((roomId) => {
      const clients = getAllConnectedClients(roomId);
      clients.forEach(({ socketId }) => {
        io.to(socketId).emit(ACTIONS.DISCONNECTED, {
          socketId: socket.id,
          username: userSocketMap[socket.id],
        });
      });
    });
    delete userSocketMap[socket.id];
    socket.leave();
  });
});

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
