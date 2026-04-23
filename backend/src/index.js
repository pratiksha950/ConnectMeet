import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import cors from "cors";
import connectDB from "./db.js";
import dotenv from "dotenv"
import connectToSocket from "./controllers/socketManager.js";


const PORT = process.env.PORT || 8000;

dotenv.config();

const app = express();
const server = createServer(app);
const io=connectToSocket(server);
app.use(express.json({limit:"40kb"}));
app.use(express.urlencoded({extended:true,limit:"40kb"}));

app.set("port", process.env.PORT || 8000);
app.use(cors());


app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  connectDB()
});


