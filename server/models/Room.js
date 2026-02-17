import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
  roomId: String,
 files: [
  {
    url: String,
    public_id: String,
    originalName: String,
    size: Number,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }
]
,
  expiresAt: Date
});

export default mongoose.model("Room", roomSchema);
