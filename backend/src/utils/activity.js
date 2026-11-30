import Activity from "../models/Activity.js";
export const logActivity = (board, user, action, details = "", card = null) =>
  Activity.create({ board, user, action, details, card });
