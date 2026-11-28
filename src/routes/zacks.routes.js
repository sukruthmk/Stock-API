import { Router } from "express";
import { getZacksQuote } from "../controllers/zacks.controller.js";

const router = Router();

router.get("/", getZacksQuote);

export default router;
