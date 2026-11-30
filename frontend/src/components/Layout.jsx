import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Layout() {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  async function exit() { await logout(); navigate("/login"); }
  return <><header className="topbar"><Link className="brand" to="/">▦ TaskBoard</Link><nav><Link to="/">Boards</Link><Link to="/work">My work</Link><span>{user?.name}</span><button className="ghost" onClick={exit}>Logout</button></nav></header><main className="container"><Outlet /></main></>;
}
