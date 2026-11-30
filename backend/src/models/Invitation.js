import mongoose from "mongoose";
const invitationSchema = new mongoose.Schema({
  board: { type: mongoose.Schema.Types.ObjectId, ref: "Board", required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  role: { type: String, enum: ["member", "admin"], default: "member" },
  status: { type: String, enum: ["pending", "accepted"], default: "pending" }
}, { timestamps: true });
invitationSchema.index({ board: 1, email: 1 }, { unique: true });
export default mongoose.model("Invitation", invitationSchema);
