import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name:{type:String,required:true},
  email:{type:String,required:true,unique:true,lowercase:true},
  password:{type:String,required:true,select:false},
  role:{type:String,enum:["admin","manager","member"],default:"member"},
  status:{type:String,enum:["active","inactive"],default:"active"}
},{timestamps:true});

userSchema.pre("save", async function(next){
  if(this.isModified("password")) this.password = await bcrypt.hash(this.password,12);
  next();
});
userSchema.methods.comparePassword = function(p){ return bcrypt.compare(p,this.password); };
userSchema.methods.safe = function(){ return {id:this._id,name:this.name,email:this.email,role:this.role,status:this.status}; };

export const User = mongoose.model("User", userSchema);

export const Team = mongoose.model("Team", new mongoose.Schema({
  name:{type:String,required:true},
  description:{type:String,default:""},
  lead:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
  members:[{type:mongoose.Schema.Types.ObjectId,ref:"User"}]
},{timestamps:true}));

export const Project = mongoose.model("Project", new mongoose.Schema({
  name:{type:String,required:true},
  description:{type:String,default:""},
  team:{type:mongoose.Schema.Types.ObjectId,ref:"Team"},
  owner:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
  status:{type:String,enum:["planning","active","on-hold","completed"],default:"planning"},
  priority:{type:String,enum:["low","medium","high","critical"],default:"medium"},
  dueDate:Date,
  budget:{type:Number,default:0}
},{timestamps:true}));

export const Task = mongoose.model("Task", new mongoose.Schema({
  title:{type:String,required:true},
  description:{type:String,default:""},
  project:{type:mongoose.Schema.Types.ObjectId,ref:"Project"},
  assignee:{type:mongoose.Schema.Types.ObjectId,ref:"User",default:null},
  createdBy:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
  status:{type:String,enum:["todo","in-progress","review","done"],default:"todo"},
  priority:{type:String,enum:["low","medium","high","critical"],default:"medium"},
  dueDate:Date
},{timestamps:true}));

export const Audit = mongoose.model("Audit", new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
  action:String,
  entity:String,
  message:String
},{timestamps:true}));
