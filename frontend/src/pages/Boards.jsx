import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
export default function Boards(){
 const [boards,setBoards]=useState([]),[title,setTitle]=useState(""),[description,setDescription]=useState(""),[error,setError]=useState("");
 async function load(){try{setBoards(await api("/boards"));}catch(e){setError(e.message);}}
 useEffect(()=>{load();},[]);
 async function create(e){e.preventDefault();try{await api("/boards",{method:"POST",body:JSON.stringify({title,description})});setTitle("");setDescription("");load();}catch(e){setError(e.message);}}
 return <><div className="page-head"><div><h1>Your boards</h1><p className="muted">A shared space for every team project.</p></div></div>{error&&<p className="error">{error}</p>}<form className="panel create-form" onSubmit={create}><h3>Create a board</h3><input placeholder="Board name" required value={title} onChange={e=>setTitle(e.target.value)}/><input placeholder="Short description (optional)" value={description} onChange={e=>setDescription(e.target.value)}/><button className="primary">Create board</button></form><div className="board-grid">{boards.map(b=><Link className="board-tile" to={`/boards/${b._id}`} key={b._id}><span className="tile-icon">▦</span><h3>{b.title}</h3><p>{b.description||"No description yet"}</p><small>{b.members.length} member(s)</small></Link>)}</div>{!boards.length&&<p className="muted">No boards yet. Create your first board above.</p>}</>;
}
