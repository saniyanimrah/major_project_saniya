import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { createLogger } from "./lib/logger.js";

const logger = createLogger(env.logLevel);
const app = createApp();

app.listen(env.port, () => {
  logger.info(`Smart Rail server listening on http://localhost:${env.port}`);
});

