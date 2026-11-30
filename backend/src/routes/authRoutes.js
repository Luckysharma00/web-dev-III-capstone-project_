import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Board from "../models/Board.js";
import Invitation from "../models/Invitation.js";
import { protect } from "../middleware/auth.js";
import { signAccess, signRefresh, hashToken } from "../utils/tokens.js";

const router = Router();
const cookieOptions = {
  httpOnly: true, secure: process.env.NODE_ENV === "production",
  sameSite: "lax", maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/auth"
};
const sendSession = async (user, res) => {
  const accessToken = signAccess(user);
  const refreshToken = signRefresh(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();
  res.cookie("refreshToken", refreshToken, cookieOptions);
  res.json({ accessToken, user: { id: user._id, name: user.name, email: user.email } });
};

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 8)
      return res.status(400).json({ message: "Name, email and password (minimum 8 characters) are required" });
    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ message: "Email is already registered" });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
    const invitations = await Invitation.find({ email: user.email, status: "pending" });
    for (const invite of invitations) {
      const board = await Board.findById(invite.board);
      if (board && !board.members.some(m => m.user.toString() === user._id.toString())) {
        board.members.push({ user: user._id, role: invite.role });
        await board.save();
        invite.status = "accepted"; await invite.save();
      }
    }
    await sendSession(user, res);
  } catch (e) { next(e); }
});
router.post("/login", async (req, res, next) => {
  try {
    const user = await User.findOne({ email: (req.body.email || "").toLowerCase() }).select("+password");
    if (!user || !await bcrypt.compare(req.body.password || "", user.password))
      return res.status(401).json({ message: "Invalid email or password" });
    await sendSession(user, res);
  } catch (e) { next(e); }
});
router.post("/refresh", async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: "Refresh token missing" });
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select("+refreshTokenHash");
    if (!user || user.refreshTokenHash !== hashToken(token)) return res.status(401).json({ message: "Refresh token revoked" });
    await sendSession(user, res);
  } catch { res.status(401).json({ message: "Invalid refresh token" }); }
});
router.post("/logout", async (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      const user = await User.findById(decoded.id).select("+refreshTokenHash");
      if (user) { user.refreshTokenHash = null; await user.save(); }
    } catch {}
  }
  res.clearCookie("refreshToken", { ...cookieOptions, maxAge: undefined });
  res.json({ message: "Logged out" });
});
router.get("/me", protect, (req, res) => res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email } }));
export default router;
