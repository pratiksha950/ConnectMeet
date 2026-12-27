import express from "express";
import { createServer } from "node:http";
import cors from "cors";
import connectDB from "./db.js";
import dotenv from "dotenv";
import {connectToSocket} from "./controllers/socketManager.js";
import userRouter from "./router/users.router.js";

dotenv.config();

const PORT = process.env.PORT || 8000;

const app = express();
const server = createServer(app);
connectToSocket(server);
app.use(express.json({limit:"40kb"}));
app.use(express.urlencoded({extended:true,limit:"40kb"}));

app.set("port", process.env.PORT || 8000);
app.use(cors());


app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.use("/api/v1/users", userRouter);

const startServer = async () => {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Unable to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();


