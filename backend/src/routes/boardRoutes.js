import { Router } from "express";
import Board from "../models/Board.js";
import User from "../models/User.js";
import Invitation from "../models/Invitation.js";
import Activity from "../models/Activity.js";
import { protect, boardAccess, ownerOrAdmin } from "../middleware/auth.js";
import { logActivity } from "../utils/activity.js";
const router = Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const boards = await Board.find({ "members.user": req.user._id }).sort({ updatedAt: -1 });
    res.json(boards);
  } catch (e) { next(e); }
});
router.post("/", async (req, res, next) => {
  try {
    if (!req.body.title?.trim()) return res.status(400).json({ message: "Board title is required" });
    const board = await Board.create({
      title: req.body.title, description: req.body.description || "", owner: req.user._id,
      members: [{ user: req.user._id, role: "owner" }]
    });
    await logActivity(board._id, req.user._id, "created board", board.title);
    res.status(201).json(board);
  } catch (e) { next(e); }
});
router.get("/:id/lists", boardAccess, async (req, res, next) => {
  try {
    const List = (await import("../models/List.js")).default;
    const Card = (await import("../models/Card.js")).default;
    const lists = await List.find({ board: req.board._id }).sort({ position: 1 });
    const result = await Promise.all(lists.map(async list => ({
      ...list.toObject(),
      cards: await Card.find({ list: list._id }).populate("assignedTo", "name").sort({ position: 1 })
    })));
    res.json(result);
  } catch (e) { next(e); }
});
router.get("/:id", boardAccess, async (req, res) => {
  await req.board.populate("members.user", "name email");
  res.json(req.board);
});
router.patch("/:id", boardAccess, ownerOrAdmin, async (req, res, next) => {
  try {
    if (req.body.title !== undefined) req.board.title = req.body.title;
    if (req.body.description !== undefined) req.board.description = req.body.description;
    await req.board.save();
    await logActivity(req.board._id, req.user._id, "updated board", req.board.title);
    res.json(req.board);
  } catch (e) { next(e); }
});
router.delete("/:id", boardAccess, ownerOrAdmin, async (req, res, next) => {
  try {
    const boardId = req.board._id;
    const List = (await import("../models/List.js")).default;
    const Card = (await import("../models/Card.js")).default;
    await Promise.all([List.deleteMany({ board: boardId }), Card.deleteMany({ board: boardId }), Activity.deleteMany({ board: boardId }), Invitation.deleteMany({ board: boardId })]);
    await req.board.deleteOne();
    res.json({ message: "Board deleted" });
  } catch (e) { next(e); }
});
router.get("/:boardId/members", boardAccess, async (req, res) => {
  await req.board.populate("members.user", "name email");
  res.json(req.board.members);
});
router.post("/:boardId/invites", boardAccess, ownerOrAdmin, async (req, res, next) => {
  try {
    const email = (req.body.email || "").toLowerCase().trim();
    const role = req.body.role === "admin" ? "admin" : "member";
    if (!email) return res.status(400).json({ message: "Email is required" });
    const existingUser = await User.findOne({ email });
    if (existingUser && req.board.members.some(m => m.user.toString() === existingUser._id.toString()))
      return res.status(409).json({ message: "User is already a board member" });
    let invitation = await Invitation.findOne({ board: req.board._id, email });
    if (invitation) { invitation.role = role; invitation.status = "pending"; await invitation.save(); }
    else invitation = await Invitation.create({ board: req.board._id, email, invitedBy: req.user._id, role });
    if (existingUser) {
      req.board.members.push({ user: existingUser._id, role }); await req.board.save();
      invitation.status = "accepted"; await invitation.save();
    }
    await logActivity(req.board._id, req.user._id, "invited member", email);
    res.status(201).json({ message: existingUser ? "Member added to board" : "Invitation saved; it will be accepted when this email registers", invitation });
  } catch (e) { next(e); }
});
router.patch("/:boardId/members/:userId", boardAccess, ownerOrAdmin, async (req, res, next) => {
  try {
    const member = req.board.members.find(m => m.user.toString() === req.params.userId);
    if (!member) return res.status(404).json({ message: "Member not found" });
    if (member.role === "owner") return res.status(400).json({ message: "Owner role cannot be changed" });
    if (!["member", "admin"].includes(req.body.role)) return res.status(400).json({ message: "Invalid role" });
    member.role = req.body.role; await req.board.save();
    await logActivity(req.board._id, req.user._id, "changed member role", req.body.role);
    res.json(req.board);
  } catch (e) { next(e); }
});
router.delete("/:boardId/members/:userId", boardAccess, ownerOrAdmin, async (req, res, next) => {
  try {
    req.board.members = req.board.members.filter(m => m.user.toString() !== req.params.userId || m.role === "owner");
    await req.board.save();
    await logActivity(req.board._id, req.user._id, "removed member", req.params.userId);
    res.json({ message: "Member removed" });
  } catch (e) { next(e); }
});
router.get("/:boardId/activity", boardAccess, async (req, res, next) => {
  try {
    const items = await Activity.find({ board: req.board._id }).populate("user", "name").sort({ createdAt: -1 }).limit(100);
    res.json(items);
  } catch (e) { next(e); }
});
export default router;
