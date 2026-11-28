import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import zacksRoutes from "./routes/zacks.routes.js";

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(morgan("combined"));

  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/zacks", zacksRoutes);

  // 404 handler
  app.use((_req, res) => res.status(404).json({ error: "Not found" }));

  // Central error handler
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
};
