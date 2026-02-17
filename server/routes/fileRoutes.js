import express from "express";
import upload from "../middleware/uploadMiddleware.js";
import Room from "../models/Room.js";
import { io } from "../index.js";

const router = express.Router();

router.post("/upload/:roomId", upload.single("file"), async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findOne({ roomId });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    // 🔥 Cloudinary correct URL is in req.file.path
    room.files.push({
  url: req.file.path,
  public_id: req.file.filename,
  originalName: req.file.originalname,
  size: req.file.size,
  createdAt: new Date()
});


    await room.save();
    io.to(roomId).emit("file-uploaded", room.files);


    res.json({
      message: "File uploaded",
      files: room.files
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Upload failed" });
  }
});

router.get("/room/:roomId", async (req, res) => {
  try {
    const { roomId } = req.params;
    const room = await Room.findOne({ roomId });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json(room.files);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
