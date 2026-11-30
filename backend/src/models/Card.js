import mongoose from "mongoose";
const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  text: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
});
const cardSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  board: { type: mongoose.Schema.Types.ObjectId, ref: "Board", required: true },
  list: { type: mongoose.Schema.Types.ObjectId, ref: "List", required: true },
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  labels: [{ type: String, trim: true }],
  dueDate: { type: Date, default: null },
  comments: [commentSchema],
  position: { type: Number, default: 0 }
}, { timestamps: true });
cardSchema.index({ assignedTo: 1, dueDate: 1 });
cardSchema.index({ board: 1, list: 1, position: 1 });
export default mongoose.model("Card", cardSchema);
