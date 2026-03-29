import path from "node:path";
import dotenv from "dotenv";

const envCandidates = [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "../../.env"),
  process.env.INIT_CWD ? path.resolve(process.env.INIT_CWD, ".env") : null,
].filter(Boolean);

for (const candidate of envCandidates) {
  dotenv.config({ path: candidate, override: false });
}

const toBool = (value, fallback = false) => {
  if (value === undefined) {
    return fallback;
  }

  return String(value).toLowerCase() === "true";
};

export const env = {
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  sqlitePath: process.env.SQLITE_PATH || "./data/smart-rail.sqlite",
  defaultMockMode: toBool(process.env.DEFAULT_MOCK_MODE, true),
  logLevel: process.env.LOG_LEVEL || "info",
  geminiApiBaseUrl:
    process.env.GEMINI_API_BASE_URL || "https://generativelanguage.googleapis.com/v1beta",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  railApiBaseUrl: process.env.RAIL_API_BASE_URL || "https://indianrailapi.com/api/v2",
  railApiKey: process.env.RAIL_API_KEY || "",
  weatherApiBaseUrl: process.env.WEATHER_API_BASE_URL || "https://api.openweathermap.org/data/2.5",
  weatherApiKey: process.env.WEATHER_API_KEY || "",
};

export const hasGeminiApi = Boolean(env.geminiApiBaseUrl && env.geminiApiKey);
export const hasRailApi = Boolean(env.railApiBaseUrl && env.railApiKey);
export const hasWeatherApi = Boolean(env.weatherApiBaseUrl && env.weatherApiKey);
