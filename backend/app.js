import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import db from "./db/db.config.js";
import mainRouter from "./src/api/main.routes.js";
import errorHandler from "./src/middleware/errorHandler.js";  

const port = process.env.DB_PORT;

const app = express();
app.use(cors({
  origin : "http://localhost:5173",
}))

app.use(express.json());

app.use("/api", mainRouter);
app.use(errorHandler);

const serverRunning = async () => {
  try {
    const Connection = await db.getConnection();
    Connection.release();

    app.listen(port, (err) => {
      if (err) {
        throw err;
      }
      console.log(`Server is running on port localhost:${port}`);
    });
  } catch (error) {
    console.error("Error connecting to the database:", error);
  }
};

serverRunning();
