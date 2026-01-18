import express from "express";

import authController from "#controllers/auth.controller.js";
import authMeRequired from "#middlewares/authMeRequired.js";

const authRouter = express.Router();

authRouter.post("/register", authController.register);
authRouter.post("/login", authController.login);
authRouter.post("/logout", authMeRequired, authController.logout);
authRouter.post("/refresh-token", authController.refreshTokenHandle);

export default authRouter;
