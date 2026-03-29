import { db } from "../db/sqlite.js";

const insertStatement = db.prepare(`
  INSERT INTO request_logs (question, mock_mode, plan_json, tool_results_json, answer, status)
  VALUES (@question, @mock_mode, @plan_json, @tool_results_json, @answer, @status)
`);

export const logRequest = ({
  question,
  mockMode,
  plan,
  toolResults,
  answer,
  status,
}) => {
  insertStatement.run({
    question,
    mock_mode: mockMode ? 1 : 0,
    plan_json: plan ? JSON.stringify(plan) : null,
    tool_results_json: toolResults ? JSON.stringify(toolResults) : null,
    answer: answer || null,
    status,
  });
};
