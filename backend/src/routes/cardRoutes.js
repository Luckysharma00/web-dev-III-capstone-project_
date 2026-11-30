import { Router } from "express";
import Card from "../models/Card.js";
import List from "../models/List.js";
import Board from "../models/Board.js";
import { protect } from "../middleware/auth.js";
import { logActivity } from "../utils/activity.js";
const router = Router(); router.use(protect);

async function getMember(boardId, userId) {
  const board = await Board.findById(boardId);
  const member = board?.members.find(m => m.user.toString() === userId.toString());
  return { board, member };
}
router.post("/", async (req, res, next) => {
  try {
    const { title, list: listId } = req.body;
    const list = await List.findById(listId);
    if (!list) return res.status(404).json({ message: "List not found" });
    const { board, member } = await getMember(list.board, req.user._id);
    if (!member) return res.status(403).json({ message: "Not a board member" });
    if (!title?.trim()) return res.status(400).json({ message: "Card title is required" });
    const card = await Card.create({
      title, description: req.body.description || "", list: list._id, board: board._id,
      assignedTo: (req.body.assignedTo || []).filter(id => board.members.some(m => m.user.toString() === id)),
      labels: req.body.labels || [], dueDate: req.body.dueDate || null,
      position: await Card.countDocuments({ list: list._id })
    });
    await logActivity(board._id, req.user._id, "created card", card.title, card._id);
    res.status(201).json(card);
  } catch (e) { next(e); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const card = await Card.findById(req.params.id).populate("assignedTo", "name email").populate("comments.user", "name");
    if (!card) return res.status(404).json({ message: "Card not found" });
    const { member } = await getMember(card.board, req.user._id);
    if (!member) return res.status(403).json({ message: "Not a board member" });
    res.json(card);
  } catch (e) { next(e); }
});
router.patch("/:id", async (req, res, next) => {
  try {
    const card = await Card.findById(req.params.id);
    if (!card) return res.status(404).json({ message: "Card not found" });
    const { board, member } = await getMember(card.board, req.user._id);
    if (!member) return res.status(403).json({ message: "Not a board member" });
    const allowed = ["title", "description", "labels", "dueDate", "assignedTo", "position"];
    for (const key of allowed) if (req.body[key] !== undefined) card[key] = req.body[key];
    if (req.body.assignedTo) {
      const valid = new Set(board.members.map(m => m.user.toString()));
      card.assignedTo = req.body.assignedTo.filter(id => valid.has(id.toString()));
    }
    await card.save();
    await logActivity(board._id, req.user._id, "updated card", card.title, card._id);
    await card.populate("assignedTo", "name email");
    res.json(card);
  } catch (e) { next(e); }
});
router.patch("/:id/move", async (req, res, next) => {
  try {
    const card = await Card.findById(req.params.id);
    const target = await List.findById(req.body.listId);
    if (!card || !target) return res.status(404).json({ message: "Card or target list not found" });
    if (card.board.toString() !== target.board.toString()) return res.status(400).json({ message: "Target list must belong to the same board" });
    const { member } = await getMember(card.board, req.user._id);
    if (!member) return res.status(403).json({ message: "Not a board member" });
    card.list = target._id; card.position = await Card.countDocuments({ list: target._id });
    await card.save();
    await logActivity(card.board, req.user._id, "moved card", `${card.title} to ${target.title}`, card._id);
    res.json(card);
  } catch (e) { next(e); }
});
router.delete("/:id", async (req, res, next) => {
  try {
    const card = await Card.findById(req.params.id);
    if (!card) return res.status(404).json({ message: "Card not found" });
    const { member } = await getMember(card.board, req.user._id);
    if (!member) return res.status(403).json({ message: "Not a board member" });
    await card.deleteOne(); await logActivity(card.board, req.user._id, "deleted card", card.title, card._id);
    res.json({ message: "Card deleted" });
  } catch (e) { next(e); }
});
router.post("/:id/comments", async (req, res, next) => {
  try {
    const card = await Card.findById(req.params.id);
    if (!card) return res.status(404).json({ message: "Card not found" });
    const { member } = await getMember(card.board, req.user._id);
    if (!member) return res.status(403).json({ message: "Not a board member" });
    if (!req.body.text?.trim()) return res.status(400).json({ message: "Comment cannot be empty" });
    card.comments.push({ user: req.user._id, text: req.body.text });
    await card.save(); await logActivity(card.board, req.user._id, "commented on card", card.title, card._id);
    await card.populate("comments.user", "name");
    res.status(201).json(card.comments.at(-1));
  } catch (e) { next(e); }
});
export default router;
