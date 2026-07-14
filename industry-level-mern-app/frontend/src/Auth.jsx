import {createContext,useContext,useEffect,useState} from "react";
import {api} from "./api";
const C=createContext(null);
export function AuthProvider({children}){
  const[user,setUser]=useState(()=>JSON.parse(localStorage.getItem("ops_user")||"null"));
  const[loading,setLoading]=useState(true);
  useEffect(()=>{const t=localStorage.getItem("ops_token");if(!t)return setLoading(false);
    api.get("/auth/me").then(r=>setUser(r.data.user)).catch(logout).finally(()=>setLoading(false))},[]);
  async function login(v){const r=await api.post("/auth/login",v);localStorage.setItem("ops_token",r.data.token);localStorage.setItem("ops_user",JSON.stringify(r.data.user));setUser(r.data.user)}
  function logout(){localStorage.removeItem("ops_token");localStorage.removeItem("ops_user");setUser(null)}
  return <C.Provider value={{user,loading,login,logout}}>{children}</C.Provider>
}
export const useAuth=()=>useContext(C);
