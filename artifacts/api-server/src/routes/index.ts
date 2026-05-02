import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import contactsRouter from "./contacts";
import botLogsRouter from "./botLogs";
import dailyUpdateRouter from "./dailyUpdate";
import botConfigRouter from "./botConfig";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(contactsRouter);
router.use(botLogsRouter);
router.use(dailyUpdateRouter);
router.use(botConfigRouter);
router.use(dashboardRouter);

export default router;
