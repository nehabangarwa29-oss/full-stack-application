import {useEffect,useState} from "react";import {api} from "./api";import toast from "react-hot-toast";

export function Dashboard(){const[s,setS]=useState(null);useEffect(()=>{api.get("/dashboard/stats").then(r=>setS(r.data))},[]);if(!s)return <p>Loading...</p>;
return <><h2>Dashboard</h2><div className="stats">{[["Users",s.users],["Teams",s.teams],["Projects",s.projects],["Tasks",s.tasks],["Done",s.done],["Overdue",s.overdue]].map(x=><article key={x[0]}><span>{x[0]}</span><strong>{x[1]}</strong></article>)}</div><div className="panel"><h3>Completion {s.completion}%</h3>{s.recent.map(t=><div className="row" key={t._id}><span>{t.title}</span><b>{t.status}</b></div>)}</div></>}

function Crud({type,title,fields}){
 const[data,setData]=useState([]),[form,setForm]=useState({});
 const load=()=>api.get("/"+type).then(r=>setData(r.data));
 useEffect(load,[]);
 async function add(e){e.preventDefault();try{await api.post("/"+type,form);setForm({});load();toast.success(title+" created")}catch(x){toast.error(x.response?.data?.message||"Error")}}
 async function del(id){await api.delete(`/${type}/${id}`);load()}
 return <><h2>{title}</h2><form className="inline" onSubmit={add}>{fields.map(f=><input key={f} placeholder={f} value={form[f]||""} onChange={e=>setForm({...form,[f]:e.target.value})}/>)}<button>Add</button></form><div className="panel">{data.map(x=><div className="row" key={x._id}><span>{x.name||x.title}</span><b>{x.status||x.description}</b><button onClick={()=>del(x._id)}>Delete</button></div>)}</div></>
}
export const Teams=()=> <Crud type="teams" title="Teams" fields={["name","description","lead"]}/>;
export const Projects=()=> <Crud type="projects" title="Projects" fields={["name","description","team","status","priority"]}/>;
export const Tasks=()=> <Crud type="tasks" title="Tasks" fields={["title","description","project","status","priority","assignee"]}/>;

export function Users(){const[d,setD]=useState([]);const load=()=>api.get("/users").then(r=>setD(r.data));useEffect(load,[]);
return <><h2>Users</h2><div className="panel">{d.map(u=><div className="row" key={u._id}><span>{u.name}<small>{u.email}</small></span><select value={u.role} onChange={e=>api.patch(`/users/${u._id}/role`,{role:e.target.value}).then(load)}><option>admin</option><option>manager</option><option>member</option></select></div>)}</div></>}
export function Audit(){const[d,setD]=useState([]);useEffect(()=>{api.get("/audit").then(r=>setD(r.data))},[]);return <><h2>Audit Logs</h2><div className="panel">{d.map(a=><div className="row" key={a._id}><span>{a.user?.name}</span><b>{a.action} {a.entity}</b><small>{a.message}</small></div>)}</div></>}
