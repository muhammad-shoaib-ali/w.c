import { Router, type IRouter } from "express";
import aiRouter from "./ai";
import healthRouter from "./health";
import matchesRouter from "./matches";
import newsRouter from "./news";
import playersRouter from "./players";
import squadsRouter from "./squads";
import teamsRouter from "./teams";

const router: IRouter = Router();

router.use(healthRouter);
router.use(aiRouter);
router.use(newsRouter);
router.use(matchesRouter);
router.use(teamsRouter);
router.use(playersRouter);
router.use(squadsRouter);

export default router;
