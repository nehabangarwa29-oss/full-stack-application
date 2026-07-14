import {LayoutDashboard,Users,UsersRound,FolderKanban,ListTodo,Activity,LogOut} from "lucide-react";
import {NavLink,Outlet} from "react-router-dom";
import {useAuth} from "./Auth";

export default function Layout(){
 const{user,logout}=useAuth();
 const links=[["/","Dashboard",LayoutDashboard],["/teams","Teams",UsersRound],["/projects","Projects",FolderKanban],["/tasks","Tasks",ListTodo],
 ...(user.role==="admin"?[["/users","Users",Users],["/audit","Audit Logs",Activity]]:[])];
 return <div className="shell">
   <aside><h2>OpsFlow</h2><p>Enterprise Workspace</p><nav>{links.map(([to,l,I])=><NavLink key={to} to={to} end={to==="/"}><I size={18}/>{l}</NavLink>)}</nav>
   <div className="user"><strong>{user.name}</strong><span>{user.role}</span><button onClick={logout}><LogOut size={17}/></button></div></aside>
   <main><header><h1>OpsFlow Dashboard</h1><span>{user.role}</span></header><section><Outlet/></section></main>
 </div>
}
