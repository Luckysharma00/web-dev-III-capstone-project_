import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Board from "../models/Board.js";

export async function protect(req, res, next) {
  try {
    const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!token) return res.status(401).json({ message: "Access token required" });
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: "Account not found" });
    req.user = user;
    next();
  } catch { res.status(401).json({ message: "Invalid or expired access token" }); }
}
export async function boardAccess(req, res, next) {
  try {
    const boardId = req.params.boardId || req.params.id || req.body.board;
    const board = await Board.findById(boardId);
    if (!board) return res.status(404).json({ message: "Board not found" });
    const membership = board.members.find(m => m.user.toString() === req.user._id.toString());
    if (!membership) return res.status(403).json({ message: "You are not a member of this board" });
    req.board = board;
    req.boardRole = membership.role;
    next();
  } catch (e) { next(e); }
}
export const ownerOrAdmin = (req, res, next) =>
  ["owner", "admin"].includes(req.boardRole)
    ? next()
    : res.status(403).json({ message: "Owner or admin permission required" });
