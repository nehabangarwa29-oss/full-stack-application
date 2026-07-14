import jwt from "jsonwebtoken";
import { User, Audit } from "./models.js";

export async function protect(req,res,next){
  try{
    const h=req.headers.authorization;
    if(!h?.startsWith("Bearer ")) return res.status(401).json({message:"Authentication required"});
    const d=jwt.verify(h.split(" ")[1],process.env.JWT_SECRET);
    const user=await User.findById(d.userId);
    if(!user || user.status!=="active") return res.status(401).json({message:"Account unavailable"});
    req.user=user;
    next();
  }catch{
    res.status(401).json({message:"Invalid or expired token"});
  }
}

export const allowRoles=(...roles)=>(req,res,next)=>
  roles.includes(req.user.role)?next():res.status(403).json({message:"Permission denied"});

export async function audit(user,action,entity,message){
  try{ await Audit.create({user,action,entity,message}); }catch{}
}
