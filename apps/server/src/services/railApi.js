import { env, hasRailApi } from "../config/env.js";
import { getCachedValue, setCachedValue } from "./cacheService.js";
import { mockResponses } from "./mockData.js";
import { withRetry } from "../lib/retry.js";

const longTtlMs = 1000 * 60 * 60 * 24 * 7;
const shortTtlMs = 1000 * 60 * 10;

const buildCacheKey = (toolName, params) => `${toolName}:${JSON.stringify(params)}`;

const fetchJson = async (url) => {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Rail API failed (${response.status}): ${text}`);
  }

  return response.json();
};

const getMockOrLive = async ({ toolName, params, ttlMs, urlBuilder, allowLive }) => {
  const cacheKey = buildCacheKey(toolName, params);
  const cached = getCachedValue(cacheKey);

  if (cached) {
    return { data: cached, source: "cache" };
  }

  if (!allowLive || !hasRailApi) {
    const mock = mockResponses[toolName](params);
    setCachedValue(cacheKey, mock, "mock", ttlMs);
    return { data: mock, source: "mock" };
  }

  const url = urlBuilder();
  const data = await withRetry(() => fetchJson(url), { attempts: 2, delayMs: 300 });
  setCachedValue(cacheKey, data, "rail_api", ttlMs);
  return { data, source: "rail_api" };
};

export const railTools = {
  async trains_between_stations(params, context) {
    return getMockOrLive({
      toolName: "trains_between_stations",
      params,
      ttlMs: shortTtlMs,
      allowLive: !context.mockMode,
      urlBuilder: () =>
        `${env.railApiBaseUrl}/TrainBetweenStation/apikey/${env.railApiKey}/From/${encodeURIComponent(params.from)}/To/${encodeURIComponent(params.to)}`,
    });
  },
  async live_train_status(params, context) {
    return getMockOrLive({
      toolName: "live_train_status",
      params,
      ttlMs: shortTtlMs,
      allowLive: !context.mockMode,
      urlBuilder: () =>
        `${env.railApiBaseUrl}/LiveTrainStatus/apikey/${env.railApiKey}/TrainNumber/${encodeURIComponent(params.trainNumber)}`,
    });
  },
  async seat_availability(params, context) {
    return getMockOrLive({
      toolName: "seat_availability",
      params,
      ttlMs: shortTtlMs,
      allowLive: !context.mockMode,
      urlBuilder: () =>
        `${env.railApiBaseUrl}/SeatAvailability/apikey/${env.railApiKey}/TrainNumber/${encodeURIComponent(params.trainNumber)}/From/${encodeURIComponent(params.from)}/To/${encodeURIComponent(params.to)}/Date/${encodeURIComponent(params.date)}/Quota/${encodeURIComponent(params.quota)}`,
    });
  },
  async pnr_status(params, context) {
    return getMockOrLive({
      toolName: "pnr_status",
      params,
      ttlMs: shortTtlMs,
      allowLive: !context.mockMode,
      urlBuilder: () =>
        `${env.railApiBaseUrl}/PNRCheck/apikey/${env.railApiKey}/PNR/${encodeURIComponent(params.pnr)}`,
    });
  },
  async station_search(params, context) {
    return getMockOrLive({
      toolName: "station_search",
      params,
      ttlMs: longTtlMs,
      allowLive: !context.mockMode,
      urlBuilder: () =>
        `${env.railApiBaseUrl}/StationCodeOrName/apikey/${env.railApiKey}/Search/${encodeURIComponent(params.query)}`,
    });
  },
  async train_schedule(params, context) {
    return getMockOrLive({
      toolName: "train_schedule",
      params,
      ttlMs: longTtlMs,
      allowLive: !context.mockMode,
      urlBuilder: () =>
        `${env.railApiBaseUrl}/TrainSchedule/apikey/${env.railApiKey}/TrainNumber/${encodeURIComponent(params.trainNumber)}`,
    });
  },
};

