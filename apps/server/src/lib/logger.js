const levels = ["debug", "info", "warn", "error"];

const shouldLog = (targetLevel, currentLevel) => {
  return levels.indexOf(targetLevel) >= levels.indexOf(currentLevel);
};

export const createLogger = (level = "info") => ({
  debug(message, meta) {
    if (shouldLog("debug", level)) {
      console.debug("[debug]", message, meta || "");
    }
  },
  info(message, meta) {
    if (shouldLog("info", level)) {
      console.info("[info]", message, meta || "");
    }
  },
  warn(message, meta) {
    if (shouldLog("warn", level)) {
      console.warn("[warn]", message, meta || "");
    }
  },
  error(message, meta) {
    if (shouldLog("error", level)) {
      console.error("[error]", message, meta || "");
    }
  },
});

