import { Router } from "express";
import jwt from "jsonwebtoken";
import { User, Team, Project, Task, Audit } from "./models.js";
import { protect, allowRoles, audit } from "./auth.js";

const router=Router();

router.post("/auth/register",async(req,res)=>{
  if(await User.findOne({email:req.body.email?.toLowerCase()}))
    return res.status(409).json({message:"Email already registered"});
  const user=await User.create(req.body);
  res.status(201).json({
    token:jwt.sign({userId:user._id},process.env.JWT_SECRET,{expiresIn:"7d"}),
    user:user.safe()
  });
});

router.post("/auth/login",async(req,res)=>{
  const user=await User.findOne({email:req.body.email?.toLowerCase()}).select("+password");
  if(!user || !(await user.comparePassword(req.body.password||"")))
    return res.status(401).json({message:"Invalid email or password"});
  await audit(user._id,"LOGIN","User","User logged in");
  res.json({
    token:jwt.sign({userId:user._id},process.env.JWT_SECRET,{expiresIn:"7d"}),
    user:user.safe()
  });
});

router.get("/auth/me",protect,(req,res)=>res.json({user:req.user.safe()}));

router.get("/users",protect,async(req,res)=>res.json(await User.find().select("-password")));
router.patch("/users/:id/role",protect,allowRoles("admin"),async(req,res)=>
  res.json(await User.findByIdAndUpdate(req.params.id,{role:req.body.role},{new:true}))
);
router.patch("/users/:id/status",protect,allowRoles("admin"),async(req,res)=>
  res.json(await User.findByIdAndUpdate(req.params.id,{status:req.body.status},{new:true}))
);

router.get("/teams",protect,async(req,res)=>res.json(
  await Team.find().populate("lead members","name email role").sort({createdAt:-1})
));
router.post("/teams",protect,allowRoles("admin","manager"),async(req,res)=>{
  const team=await Team.create(req.body);
  await audit(req.user._id,"CREATE","Team",team.name);
  res.status(201).json(team);
});
router.patch("/teams/:id",protect,allowRoles("admin","manager"),async(req,res)=>
  res.json(await Team.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true}))
);
router.delete("/teams/:id",protect,allowRoles("admin"),async(req,res)=>{
  await Team.findByIdAndDelete(req.params.id); res.json({message:"Team deleted"});
});

router.get("/projects",protect,async(req,res)=>{
  const q={};
  if(req.query.status) q.status=req.query.status;
  if(req.query.search) q.name={$regex:req.query.search,$options:"i"};
  res.json(await Project.find(q).populate("team owner","name email").sort({createdAt:-1}));
});
router.post("/projects",protect,allowRoles("admin","manager"),async(req,res)=>{
  const project=await Project.create({...req.body,owner:req.user._id});
  await audit(req.user._id,"CREATE","Project",project.name);
  res.status(201).json(project);
});
router.patch("/projects/:id",protect,allowRoles("admin","manager"),async(req,res)=>
  res.json(await Project.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true}))
);
router.delete("/projects/:id",protect,allowRoles("admin","manager"),async(req,res)=>{
  await Task.deleteMany({project:req.params.id});
  await Project.findByIdAndDelete(req.params.id);
  res.json({message:"Project deleted"});
});

router.get("/tasks",protect,async(req,res)=>{
  const q={};
  if(req.query.status) q.status=req.query.status;
  if(req.query.project) q.project=req.query.project;
  if(req.query.search) q.title={$regex:req.query.search,$options:"i"};
  res.json(await Task.find(q).populate("project assignee createdBy","name email").sort({createdAt:-1}));
});
router.post("/tasks",protect,async(req,res)=>{
  const task=await Task.create({...req.body,createdBy:req.user._id});
  await audit(req.user._id,"CREATE","Task",task.title);
  res.status(201).json(task);
});
router.patch("/tasks/:id",protect,async(req,res)=>
  res.json(await Task.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true}))
);
router.delete("/tasks/:id",protect,async(req,res)=>{
  await Task.findByIdAndDelete(req.params.id); res.json({message:"Task deleted"});
});

router.get("/dashboard/stats",protect,async(req,res)=>{
  const [users,teams,projects,tasks,done,overdue,recent]=await Promise.all([
    User.countDocuments({status:"active"}),
    Team.countDocuments(),
    Project.countDocuments(),
    Task.countDocuments(),
    Task.countDocuments({status:"done"}),
    Task.countDocuments({dueDate:{$lt:new Date()},status:{$ne:"done"}}),
    Task.find().populate("project assignee","name").sort({createdAt:-1}).limit(6)
  ]);
  res.json({users,teams,projects,tasks,done,overdue,completion:tasks?Math.round(done/tasks*100):0,recent});
});

router.get("/audit",protect,allowRoles("admin"),async(req,res)=>
  res.json(await Audit.find().populate("user","name email role").sort({createdAt:-1}).limit(100))
);

export default router;
