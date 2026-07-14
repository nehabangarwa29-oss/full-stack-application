import dotenv from "dotenv";
dotenv.config();
import app from "./app.js";
import { connectDB } from "./db.js";

await connectDB();
app.listen(process.env.PORT||5000,()=>console.log("API running at http://localhost:5000"));
