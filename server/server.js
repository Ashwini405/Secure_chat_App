// import dotenv from 'dotenv';
// dotenv.config();

// import express from 'express';
// import http from 'http';
// import { Server } from 'socket.io';
// import cors from 'cors';
// import authRoutes from './routes/auth.js';
// import jwt from 'jsonwebtoken';

// const app = express();
// app.use(cors({ origin: true, credentials: true }));
// app.use(express.json());

// app.use('/auth', authRoutes);

// const server = http.createServer(app);
// const io = new Server(server, {
//   cors: { origin: '*' }
// });

// io.use((socket, next) => {
//   try {
//     const token = socket.handshake.auth.token;
//     jwt.verify(token, process.env.ACCESS_SECRET);
//     next();
//   } catch {
//     next(new Error('Unauthorized'));
//   }
// });

// io.on('connection', socket => {
//   socket.on('send_message', msg => {
//     io.emit('receive_message', msg);
//   });
// });

// server.listen(5000, () => console.log('Server running on port 5000'));
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import jwt from "jsonwebtoken";
import authRoutes from "./routes/auth.js";

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use("/auth", authRoutes);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

// 🔐 SOCKET AUTH MIDDLEWARE (FIXED)
io.use((socket, next) => {
  try {
    const authHeader = socket.handshake.auth.token;

    if (!authHeader) {
      return next(new Error("Unauthorized"));
    }

    // ✅ REMOVE "Bearer "
    const token = authHeader.split(" ")[1];

    jwt.verify(token, process.env.ACCESS_SECRET, (err, user) => {
      if (err) {
        console.log("JWT Error:", err.message);
        return next(new Error("Unauthorized"));
      }

      socket.user = user;
      next();
    });
  } catch (err) {
    next(new Error("Unauthorized"));
  }
});

// 💬 CHAT LOGIC
io.on("connection", (socket) => {
  console.log("User connected:", socket.user.email);

  socket.on("send_message", (msg) => {
    io.emit("receive_message", `${socket.user.email}: ${msg}`);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

server.listen(5000, () =>
  console.log("🚀 Server running on port 5000")
);
