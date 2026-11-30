import mongoose from "mongoose";
const activitySchema = new mongoose.Schema({
  board: { type: mongoose.Schema.Types.ObjectId, ref: "Board", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  action: { type: String, required: true },
  details: { type: String, default: "" },
  card: { type: mongoose.Schema.Types.ObjectId, ref: "Card", default: null }
}, { timestamps: true });
export default mongoose.model("Activity", activitySchema);
