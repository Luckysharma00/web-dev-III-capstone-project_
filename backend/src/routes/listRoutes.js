import { Router } from "express";
import List from "../models/List.js";
import Card from "../models/Card.js";
import { protect, boardAccess, ownerOrAdmin } from "../middleware/auth.js";
import { logActivity } from "../utils/activity.js";
const router = Router();
router.use(protect);
router.post("/", boardAccess, ownerOrAdmin, async (req, res, next) => {
  try {
    if (!req.body.title?.trim()) return res.status(400).json({ message: "List title is required" });
    const position = await List.countDocuments({ board: req.board._id });
    const list = await List.create({ title: req.body.title, board: req.board._id, position });
    await logActivity(req.board._id, req.user._id, "created list", list.title);
    res.status(201).json(list);
  } catch (e) { next(e); }
});
router.patch("/:id", async (req, res, next) => {
  try {
    const list = await List.findById(req.params.id);
    if (!list) return res.status(404).json({ message: "List not found" });
    req.params.boardId = list.board.toString();
    // Explicit membership/role validation for this list's board.
    const board = await (await import("../models/Board.js")).default.findById(list.board);
    const member = board?.members.find(m => m.user.toString() === req.user._id.toString());
    if (!member) return res.status(403).json({ message: "Not a board member" });
    if (!["owner", "admin"].includes(member.role)) return res.status(403).json({ message: "Owner or admin permission required" });
    if (req.body.title !== undefined) list.title = req.body.title;
    if (req.body.position !== undefined) list.position = req.body.position;
    await list.save(); await logActivity(list.board, req.user._id, "updated list", list.title);
    res.json(list);
  } catch (e) { next(e); }
});
router.delete("/:id", async (req, res, next) => {
  try {
    const list = await List.findById(req.params.id);
    if (!list) return res.status(404).json({ message: "List not found" });
    const Board = (await import("../models/Board.js")).default;
    const board = await Board.findById(list.board);
    const member = board?.members.find(m => m.user.toString() === req.user._id.toString());
    if (!member || !["owner", "admin"].includes(member.role)) return res.status(403).json({ message: "Owner or admin permission required" });
    await Card.deleteMany({ list: list._id }); await list.deleteOne();
    await logActivity(board._id, req.user._id, "deleted list", list.title);
    res.json({ message: "List and its cards deleted" });
  } catch (e) { next(e); }
});
export default router;
