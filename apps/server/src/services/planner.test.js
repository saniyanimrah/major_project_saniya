import test from "node:test";
import assert from "node:assert/strict";
import { buildFallbackPlan } from "./planner.js";

test("buildFallbackPlan detects pnr status queries", () => {
  const plan = buildFallbackPlan("Check PNR 1234567890 for me");
  assert.equal(plan[0].tool, "pnr_status");
  assert.equal(plan[0].params.pnr, "1234567890");
});

test("buildFallbackPlan detects trains between stations", () => {
  const plan = buildFallbackPlan("Which trains run from Delhi to Mumbai tonight?");
  const trainSearch = plan.find((step) => step.tool === "trains_between_stations");
  assert.ok(trainSearch);
  assert.equal(trainSearch.params.from, "Delhi");
  assert.equal(trainSearch.params.to, "Mumbai");
});

