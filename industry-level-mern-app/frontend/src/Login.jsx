import {useState} from "react";import toast from "react-hot-toast";import {useNavigate} from "react-router-dom";import {useAuth} from "./Auth";
export default function Login(){const{login}=useAuth();const n=useNavigate();const[f,setF]=useState({email:"admin@opsflow.com",password:"Admin@123"});
async function s(e){e.preventDefault();try{await login(f);n("/")}catch(x){toast.error(x.response?.data?.message||"Login failed")}}
return <div className="login"><form onSubmit={s}><h1>OpsFlow</h1><p>Industry-level MERN application</p><label>Email<input value={f.email} onChange={e=>setF({...f,email:e.target.value})}/></label><label>Password<input type="password" value={f.password} onChange={e=>setF({...f,password:e.target.value})}/></label><button>Login</button></form></div>}
