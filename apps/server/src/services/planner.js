import { executionPlanSchema, toolCatalog } from "../lib/toolSchemas.js";
import { canUseGemini, requestJsonPlan } from "./llmClient.js";

const extractPnr = (question) => question.match(/\b\d{10}\b/)?.[0];
const extractTrainNumber = (question) => question.match(/\b\d{4,6}\b/)?.[0];

const extractStations = (question) => {
  const fromToMatch = question.match(
    /from\s+([a-zA-Z\s]+?)\s+to\s+([a-zA-Z\s]+?)(?=\s+(?:on|after|before|today|tonight|tomorrow|this|next)\b|\?|$)/i,
  );

  if (!fromToMatch) {
    return null;
  }

  return {
    from: fromToMatch[1].trim(),
    to: fromToMatch[2].trim(),
  };
};

const extractCity = (question) => {
  const inMatch = question.match(/weather(?:\s+in)?\s+([a-zA-Z\s]+?)(?:\?|$)/i);
  return inMatch?.[1]?.trim() || "New Delhi";
};

export const buildFallbackPlan = (question) => {
  const lowered = question.toLowerCase();
  const plan = [];
  const trainNumber = extractTrainNumber(question);
  const pnr = extractPnr(question);
  const stations = extractStations(question);

  if (pnr) {
    plan.push({ tool: "pnr_status", params: { pnr } });
  }

  if ((lowered.includes("status") || lowered.includes("running")) && trainNumber) {
    plan.push({ tool: "live_train_status", params: { trainNumber, startDay: "1" } });
  }

  if (lowered.includes("schedule") && trainNumber) {
    plan.push({ tool: "train_schedule", params: { trainNumber } });
  }

  if ((lowered.includes("seat") || lowered.includes("availability")) && trainNumber && stations) {
    plan.push({
      tool: "seat_availability",
      params: {
        trainNumber,
        from: stations.from,
        to: stations.to,
        date: new Date().toISOString().slice(0, 10),
        classCode: "SL",
        quota: "GN",
      },
    });
  }

  if ((lowered.includes("train") || lowered.includes("trains")) && stations) {
    plan.push({
      tool: "trains_between_stations",
      params: {
        from: stations.from,
        to: stations.to,
        date: new Date().toISOString().slice(0, 10),
      },
    });
  }

  if (lowered.includes("station") && !stations) {
    const query = question.replace(/.*station/i, "").trim() || "Delhi";
    plan.push({ tool: "station_search", params: { query } });
  }

  if (lowered.includes("weather") || lowered.includes("temperature")) {
    plan.push({ tool: "weather", params: { city: extractCity(question) } });
  }

  if (plan.length === 0) {
    plan.push({ tool: "station_search", params: { query: "Delhi" } });
  }

  return plan;
};

export const createExecutionPlan = async (question) => {
  if (!canUseGemini()) {
    return buildFallbackPlan(question);
  }

  try {
    const llmResponse = await requestJsonPlan({ question, toolCatalog });
    return executionPlanSchema.parse(llmResponse.plan);
  } catch {
    return buildFallbackPlan(question);
  }
};
