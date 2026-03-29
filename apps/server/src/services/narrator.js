import { canUseGemini, requestNarration } from "./llmClient.js";

const summarizeToolResult = (result) => {
  if (result.status === "rejected") {
    return `I could not complete ${result.tool}: ${result.error}.`;
  }

  switch (result.tool) {
    case "trains_between_stations":
      return `${result.data.trains?.length || 0} trains were found between ${result.params.from} and ${result.params.to}.`;
    case "live_train_status":
      return `Train ${result.params.trainNumber} is ${result.data.delayMinutes || 0} minutes late near ${result.data.position || "its last reported location"}.`;
    case "seat_availability":
      return `Seat availability for train ${result.params.trainNumber} in ${result.params.classCode} shows ${result.data.availability?.map((item) => item.status).join(", ") || "no inventory details"}.`;
    case "pnr_status":
      return `PNR ${result.params.pnr} is currently ${result.data.currentStatus || result.data.bookingStatus || "unavailable"}.`;
    case "station_search":
      return `Station matches: ${result.data.stations?.map((station) => `${station.name} (${station.code})`).join(", ") || "none found"}.`;
    case "train_schedule":
      return `Train ${result.params.trainNumber} schedule includes ${result.data.stops?.length || 0} known stops.`;
    case "weather":
      return `Weather in ${result.params.city} is ${result.data.temperatureC || result.data.main?.temp || "unknown"} C with ${result.data.condition || result.data.weather?.[0]?.main || "unknown"} conditions.`;
    default:
      return `${result.tool} completed.`;
  }
};

export const composeAnswer = async ({ question, toolResults }) => {
  if (canUseGemini()) {
    try {
      const answer = await requestNarration({ question, toolResults });
      return {
        answer,
        sources: [...new Set(toolResults.filter((result) => result.status === "fulfilled").map((result) => result.source))],
      };
    } catch {
      // Fall through to deterministic narration.
    }
  }

  const lines = toolResults.map(summarizeToolResult);
  const answer = [`Question: ${question}`, ...lines].join(" ");
  const sources = [...new Set(toolResults.filter((result) => result.status === "fulfilled").map((result) => result.source))];

  return { answer, sources };
};
