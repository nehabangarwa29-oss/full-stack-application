import dotenv from "dotenv";
dotenv.config();
import { connectDB } from "./db.js";
import { User, Team, Project, Task, Audit } from "./models.js";

await connectDB();
await Promise.all([
  Audit.deleteMany({}),Task.deleteMany({}),Project.deleteMany({}),
  Team.deleteMany({}),User.deleteMany({})
]);

const [admin,manager,member]=await User.create([
  {name:"Admin User",email:"admin@opsflow.com",password:"Admin@123",role:"admin"},
  {name:"Manager User",email:"manager@opsflow.com",password:"Manager@123",role:"manager"},
  {name:"Member User",email:"member@opsflow.com",password:"Member@123",role:"member"}
]);

const team=await Team.create({
  name:"Engineering Team",
  description:"Core product engineering team",
  lead:manager._id,
  members:[manager._id,member._id]
});

const project=await Project.create({
  name:"Enterprise SaaS Platform",
  description:"Industry-level MERN platform",
  team:team._id,
  owner:manager._id,
  status:"active",
  priority:"critical",
  dueDate:new Date(Date.now()+30*86400000),
  budget:300000
});

await Task.create([
  {title:"Build authentication",project:project._id,assignee:member._id,createdBy:manager._id,status:"done",priority:"critical"},
  {title:"Create admin dashboard",project:project._id,assignee:member._id,createdBy:manager._id,status:"in-progress",priority:"high"}
]);

console.log("Seed complete");
console.log("Admin: admin@opsflow.com / Admin@123");
process.exit(0);
