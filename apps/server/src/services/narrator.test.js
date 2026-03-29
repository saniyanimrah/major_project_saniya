import test from "node:test";
import assert from "node:assert/strict";
import { composeAnswer } from "./narrator.js";

test("composeAnswer returns deterministic summary without live llm", async () => {
  const result = await composeAnswer({
    question: "What is the weather in Delhi?",
    toolResults: [
      {
        status: "fulfilled",
        tool: "weather",
        params: { city: "Delhi" },
        source: "mock",
        data: { temperatureC: 30, condition: "Clear" },
      },
    ],
  });

  assert.match(result.answer, /Delhi/);
  assert.deepEqual(result.sources, ["mock"]);
});
