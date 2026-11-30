import jwt from "jsonwebtoken";
import crypto from "crypto";
export const signAccess = user => jwt.sign({ id: user._id, email: user.email }, process.env.JWT_ACCESS_SECRET, { expiresIn: "15m" });
export const signRefresh = user => jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });
export const hashToken = token => crypto.createHash("sha256").update(token).digest("hex");
