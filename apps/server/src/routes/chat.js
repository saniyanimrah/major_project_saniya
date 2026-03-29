import express from "express";
import { z } from "zod";
import { createExecutionPlan } from "../services/planner.js";
import { executePlan } from "../services/toolExecutor.js";
import { composeAnswer } from "../services/narrator.js";
import { logRequest } from "../services/requestLogService.js";
import { env } from "../config/env.js";

const router = express.Router();

const chatRequestSchema = z.object({
  question: z.string().trim().min(4).max(500),
  mock: z.boolean().optional(),
});

router.post("/", async (req, res) => {
  const parsed = chatRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid request body.",
      details: parsed.error.flatten(),
    });
  }

  const mockMode = parsed.data.mock ?? env.defaultMockMode;

  try {
    const plan = await createExecutionPlan(parsed.data.question);
    const toolResults = await executePlan(plan, { mockMode });
    const response = await composeAnswer({
      question: parsed.data.question,
      toolResults,
    });

    logRequest({
      question: parsed.data.question,
      mockMode,
      plan,
      toolResults,
      answer: response.answer,
      status: "success",
    });

    return res.json(response);
  } catch (error) {
    logRequest({
      question: parsed.data.question,
      mockMode,
      status: "error",
    });

    return res.status(500).json({
      error: "The rail assistant could not complete this request.",
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

export { router as chatRouter };

