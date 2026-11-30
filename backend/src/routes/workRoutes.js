import { Router } from "express";
import Card from "../models/Card.js";
import { protect } from "../middleware/auth.js";
const router = Router(); router.use(protect);
router.get("/mine", async (req, res, next) => {
  try {
    const now = new Date();
    const weekEnd = new Date(now); weekEnd.setDate(now.getDate() + 7);
    const assigned = { assignedTo: req.user._id, dueDate: { $ne: null } };
    const [overdue, dueThisWeek] = await Promise.all([
      Card.find({ ...assigned, dueDate: { $lt: now } }).populate("board", "title").populate("list", "title").sort({ dueDate: 1 }),
      Card.find({ ...assigned, dueDate: { $gte: now, $lte: weekEnd } }).populate("board", "title").populate("list", "title").sort({ dueDate: 1 })
    ]);
    res.json({ overdue, dueThisWeek });
  } catch (e) { next(e); }
});
export default router;
