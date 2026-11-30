import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Auth({ mode }) {
  const [name,setName]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[error,setError]=useState("");
  const {login,register}=useAuth(); const navigate=useNavigate();
  async function submit(e){e.preventDefault();setError("");try{mode==="register"?await register(name,email,password):await login(email,password);navigate("/");}catch(err){setError(err.message);}}
  return <div className="auth-wrap"><form className="panel auth" onSubmit={submit}><h1>{mode==="login"?"Welcome back":"Create your account"}</h1><p className="muted">Organize team projects, one card at a time.</p>{mode==="register"&&<label>Name<input required value={name} onChange={e=>setName(e.target.value)} /></label>}<label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label><label>Password<input type="password" minLength="8" required value={password} onChange={e=>setPassword(e.target.value)} /></label>{error&&<p className="error">{error}</p>}<button className="primary full">{mode==="login"?"Login":"Register"}</button><p className="muted">{mode==="login"?"New to TaskBoard? ":"Already registered? "}<Link to={mode==="login"?"/register":"/login"}>{mode==="login"?"Create account":"Login"}</Link></p></form></div>;
}
