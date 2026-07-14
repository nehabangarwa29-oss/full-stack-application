import "express-async-errors";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes.js";

const app=express();
app.use(helmet());
app.use(cors({origin:process.env.CLIENT_URL||"http://localhost:5173"}));
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health",(req,res)=>res.json({message:"OpsFlow API running"}));
app.use("/api",routes);

app.use((req,res)=>res.status(404).json({message:"Route not found"}));
app.use((err,req,res,next)=>{
  console.error(err);
  res.status(500).json({message:err.message||"Server error"});
});

export default app;
