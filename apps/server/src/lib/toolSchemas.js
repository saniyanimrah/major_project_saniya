import { z } from "zod";

const optionalDate = z.string().min(4).optional();

export const toolSchemas = {
  trains_between_stations: z.object({
    from: z.string().min(2),
    to: z.string().min(2),
    date: optionalDate,
  }),
  live_train_status: z.object({
    trainNumber: z.string().min(3),
    startDay: z.string().optional(),
  }),
  seat_availability: z.object({
    trainNumber: z.string().min(3),
    from: z.string().min(2),
    to: z.string().min(2),
    date: z.string().min(4),
    classCode: z.string().min(2).default("SL"),
    quota: z.string().min(2).default("GN"),
  }),
  pnr_status: z.object({
    pnr: z.string().regex(/^\d{10}$/),
  }),
  station_search: z.object({
    query: z.string().min(2),
  }),
  train_schedule: z.object({
    trainNumber: z.string().min(3),
  }),
  weather: z.object({
    city: z.string().min(2),
  }),
};

export const toolCatalog = [
  {
    name: "trains_between_stations",
    description: "Find trains running between two stations.",
    schema: toolSchemas.trains_between_stations,
  },
  {
    name: "live_train_status",
    description: "Check the running status of a specific train.",
    schema: toolSchemas.live_train_status,
  },
  {
    name: "seat_availability",
    description: "Check seat availability for a train, date, class, and quota.",
    schema: toolSchemas.seat_availability,
  },
  {
    name: "pnr_status",
    description: "Check the booking status for a 10-digit PNR.",
    schema: toolSchemas.pnr_status,
  },
  {
    name: "station_search",
    description: "Search for a station by code or name.",
    schema: toolSchemas.station_search,
  },
  {
    name: "train_schedule",
    description: "Fetch the route and stops for a train number.",
    schema: toolSchemas.train_schedule,
  },
  {
    name: "weather",
    description: "Fetch current weather for a city that matters to the trip.",
    schema: toolSchemas.weather,
  },
];

export const executionPlanSchema = z.array(
  z.object({
    tool: z.enum([
      "trains_between_stations",
      "live_train_status",
      "seat_availability",
      "pnr_status",
      "station_search",
      "train_schedule",
      "weather",
    ]),
    params: z.record(z.any()),
  }),
);

