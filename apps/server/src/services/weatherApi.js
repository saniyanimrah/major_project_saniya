import { env, hasWeatherApi } from "../config/env.js";
import { getCachedValue, setCachedValue } from "./cacheService.js";
import { mockResponses } from "./mockData.js";
import { withRetry } from "../lib/retry.js";

const shortTtlMs = 1000 * 60 * 15;

export const weatherTool = async (params, context) => {
  const cacheKey = `weather:${JSON.stringify(params)}`;
  const cached = getCachedValue(cacheKey);

  if (cached) {
    return { data: cached, source: "cache" };
  }

  if (context.mockMode || !hasWeatherApi) {
    const mock = mockResponses.weather(params);
    setCachedValue(cacheKey, mock, "mock", shortTtlMs);
    return { data: mock, source: "mock" };
  }

  const url = `${env.weatherApiBaseUrl}/weather?q=${encodeURIComponent(params.city)}&appid=${env.weatherApiKey}&units=metric`;
  const data = await withRetry(async () => {
    const response = await fetch(url);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Weather API failed (${response.status}): ${text}`);
    }

    return response.json();
  });

  setCachedValue(cacheKey, data, "weather_api", shortTtlMs);
  return { data, source: "weather_api" };
};

