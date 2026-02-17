import express from "express";
import http from "http";
import mongoose from "mongoose";
import cors from "cors";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

import roomRoutes from "./routes/roomRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import { v2 as cloudinary } from "cloudinary";
import Room from "./models/Room.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/rooms", roomRoutes);
app.use("/api/files", fileRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Atlas Connected"))
  .catch(err => console.log(err));

const PORT = process.env.PORT || 5000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});
export { io };

setInterval(async () => {
  try {
    const rooms = await Room.find();

    const now = new Date();

    for (let room of rooms) {
      const remainingFiles = [];

      for (let file of room.files) {
        const diff = (now - new Date(file.createdAt)) / 1000;

        if (diff > 600) {  // 600 seconds = 10 minutes
          await cloudinary.uploader.destroy(file.public_id, {
            resource_type: "auto"
          });
        } else {
          remainingFiles.push(file);
        }
      }

      room.files = remainingFiles;
      await room.save();
    }

  } catch (err) {
    console.error("Cleanup error:", err);
  }
}, 60000); 
