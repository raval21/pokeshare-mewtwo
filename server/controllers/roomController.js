import { v4 as uuidv4 } from "uuid";
import Room from "../models/Room.js";

export const createRoom = async (req, res) => {
  const roomId = uuidv4().slice(0, 6);

  const room = await Room.create({
    roomId,
    files: [],
    expiresAt: new Date(Date.now() + 60 * 60 * 1000)
  });

  res.json(room);
};
