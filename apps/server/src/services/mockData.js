export const mockResponses = {
  trains_between_stations: ({ from, to, date }) => ({
    summary: `Found mock trains from ${from} to ${to}${date ? ` on ${date}` : ""}.`,
    trains: [
      {
        number: "12951",
        name: "Mumbai Rajdhani",
        departure: "17:35",
        arrival: "08:32",
        duration: "14h 57m",
      },
      {
        number: "12137",
        name: "Punjab Mail",
        departure: "19:35",
        arrival: "09:45",
        duration: "14h 10m",
      },
    ],
  }),
  live_train_status: ({ trainNumber }) => ({
    trainNumber,
    position: "Approaching Kota Junction",
    delayMinutes: 12,
    lastUpdated: new Date().toISOString(),
  }),
  seat_availability: ({ trainNumber, classCode, quota }) => ({
    trainNumber,
    classCode,
    quota,
    availability: [
      { dateOffset: 0, status: "WL 14" },
      { dateOffset: 1, status: "RAC 21" },
      { dateOffset: 2, status: "AVAILABLE 18" },
    ],
  }),
  pnr_status: ({ pnr }) => ({
    pnr,
    bookingStatus: "WL/12",
    currentStatus: "RAC/4",
    passengers: [
      { passenger: 1, status: "RAC/4" },
      { passenger: 2, status: "RAC/5" },
    ],
  }),
  station_search: ({ query }) => ({
    query,
    stations: [
      { code: "NDLS", name: "New Delhi", state: "Delhi" },
      { code: "NZM", name: "Hazrat Nizamuddin", state: "Delhi" },
    ],
  }),
  train_schedule: ({ trainNumber }) => ({
    trainNumber,
    name: "Sample Express",
    runsOn: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    stops: [
      { station: "New Delhi", arrival: "Source", departure: "06:00" },
      { station: "Mathura Jn", arrival: "07:45", departure: "07:50" },
      { station: "Kota Jn", arrival: "11:25", departure: "11:35" },
    ],
  }),
  weather: ({ city }) => ({
    city,
    temperatureC: 31,
    condition: "Haze",
    humidity: 52,
  }),
};

