import { toolSchemas } from "../lib/toolSchemas.js";
import { railTools } from "./railApi.js";
import { weatherTool } from "./weatherApi.js";

const toolRegistry = {
  ...railTools,
  weather: weatherTool,
};

export const executePlan = async (plan, context) => {
  const jobs = plan.map(async (step) => {
    const schema = toolSchemas[step.tool];
    const tool = toolRegistry[step.tool];

    if (!schema || !tool) {
      throw new Error(`Unsupported tool: ${step.tool}`);
    }

    const params = schema.parse(step.params);
    const result = await tool(params, context);

    return {
      tool: step.tool,
      params,
      ...result,
    };
  });

  const settled = await Promise.allSettled(jobs);

  return settled.map((entry, index) => {
    if (entry.status === "fulfilled") {
      return {
        status: "fulfilled",
        ...entry.value,
      };
    }

    return {
      status: "rejected",
      tool: plan[index].tool,
      params: plan[index].params,
      error: entry.reason instanceof Error ? entry.reason.message : String(entry.reason),
    };
  });
};

