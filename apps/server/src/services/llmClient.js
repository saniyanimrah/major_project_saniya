import { env, hasGeminiApi } from "../config/env.js";

const buildGeminiUrl = () => {
  const baseUrl = env.geminiApiBaseUrl.replace(/\/$/, "");
  return `${baseUrl}/models/${env.geminiModel}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;
};

const postJson = async (payload) => {
  const response = await fetch(buildGeminiUrl(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gemini request failed (${response.status}): ${text}`);
  }

  return response.json();
};

const extractText = (json) => {
  const parts = json?.candidates?.[0]?.content?.parts || [];
  return parts
    .map((part) => part?.text || "")
    .join("")
    .trim();
};

export const canUseGemini = () => hasGeminiApi;

export const requestJsonPlan = async ({ question, toolCatalog }) => {
  const toolDescription = toolCatalog
    .map((tool) => `- ${tool.name}: ${tool.description}`)
    .join("\n");

  const json = await postJson({
    systemInstruction: {
      parts: [
        {
          text: 'You are a rail assistant planner. Return strict JSON in the shape {"plan":[{"tool":"tool_name","params":{}}]}. Only use listed tools.',
        },
      ],
    },
    contents: [
      {
        parts: [
          {
            text: `Question: ${question}\n\nAvailable tools:\n${toolDescription}`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: "application/json",
    },
  });

  const content = extractText(json);
  return JSON.parse(content);
};

export const requestNarration = async ({ question, toolResults }) => {
  const json = await postJson({
    systemInstruction: {
      parts: [
        {
          text: "You are a helpful Indian rail assistant. Use the tool outputs faithfully. Mention uncertainty or failures clearly and keep the answer concise.",
        },
      ],
    },
    contents: [
      {
        parts: [
          {
            text: JSON.stringify({ question, toolResults }, null, 2),
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
    },
  });

  return extractText(json);
};
