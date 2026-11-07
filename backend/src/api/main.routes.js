import express from "express";
import chatRouter from "./chat/chat.routes.js";
import adminRouter from "./admin/admin.routes.js";
const mainRouter = express.Router();

mainRouter.use("/chat", chatRouter);
mainRouter.use("/admin", adminRouter);

export default mainRouter;
