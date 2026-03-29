import { useState } from "react";

const suggestedPrompts = [
  "Which trains run from Delhi to Mumbai after 5pm?",
  "Check PNR 1234567890",
  "What is the running status of train 12951?",
  "How is the weather in Jaipur for rail travel today?",
];

const phaseItems = [
  "Planner -> tool executor -> narrator backend flow",
  "SQLite cache and request logging",
  "Mock mode with offline-safe behavior",
  "Suggested prompts, loading states, and progressive rendering",
];

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function animateText(text, setMessages, messageId) {
  const words = text.split(" ");
  let current = "";

  for (const word of words) {
    current = current ? `${current} ${word}` : word;
    setMessages((messages) =>
      messages.map((message) =>
        message.id === messageId ? { ...message, content: current } : message,
      ),
    );
    await sleep(30);
  }
}

export default function App() {
  const [input, setInput] = useState("");
  const [mockMode, setMockMode] = useState(true);
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Ask about trains, PNR, schedules, or trip weather. Mock mode keeps the experience usable even before live API keys are added.",
      sources: [],
    },
  ]);

  const submitPrompt = async (promptText) => {
    const question = promptText.trim();

    if (!question || busy) {
      return;
    }

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
    };
    const assistantMessageId = `assistant-${Date.now()}`;

    setMessages((messages) => [
      ...messages,
      userMessage,
      { id: assistantMessageId, role: "assistant", content: "", sources: [] },
    ]);
    setInput("");
    setBusy(true);

    try {
      const response = await fetch(`${apiBaseUrl}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          mock: mockMode,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.details || payload.error || "Unknown server error");
      }

      await animateText(payload.answer, setMessages, assistantMessageId);
      setMessages((messages) =>
        messages.map((message) =>
          message.id === assistantMessageId
            ? { ...message, content: payload.answer, sources: payload.sources || [] }
            : message,
        ),
      );
    } catch (error) {
      setMessages((messages) =>
        messages.map((message) =>
          message.id === assistantMessageId
            ? {
                ...message,
                content:
                  error instanceof Error
                    ? error.message
                    : "Something went wrong while contacting the assistant.",
              }
            : message,
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await submitPrompt(input);
  };

  return (
    <main className="shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Smart Rail Assistant</p>
          <h1>Rail planning with tools, fallback logic, and a UI that feels alive.</h1>
          <p className="lede">
            This starter mirrors the executive summary: a planner chooses tools, the
            backend executes them in parallel, and the narrator turns results into a
            readable answer.
          </p>
        </div>
        <div className="phase-card">
          <h2>Implemented in this prompt</h2>
          <ul>
            {phaseItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="workspace">
        <aside className="sidebar">
          <div className="panel">
            <label className="toggle">
              <input
                type="checkbox"
                checked={mockMode}
                onChange={(event) => setMockMode(event.target.checked)}
              />
              <span>Mock mode</span>
            </label>
            <p className="hint">
              Keep this on until live rail and weather credentials are configured.
            </p>
          </div>

          <div className="panel">
            <h2>Try a prompt</h2>
            <div className="prompt-list">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="prompt-chip"
                  onClick={() => submitPrompt(prompt)}
                  disabled={busy}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section className="chat-panel">
          <div className="chat-log">
            {messages.map((message) => (
              <article key={message.id} className={`bubble ${message.role}`}>
                <p>{message.content || (message.role === "assistant" ? "Thinking..." : "")}</p>
                {message.sources?.length ? (
                  <div className="sources">Sources: {message.sources.join(", ")}</div>
                ) : null}
              </article>
            ))}
          </div>

          <form className="composer" onSubmit={handleSubmit}>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about trains, PNR, schedules, or trip weather..."
              rows={4}
            />
            <button type="submit" disabled={busy || !input.trim()}>
              {busy ? "Working..." : "Send"}
            </button>
          </form>
        </section>
      </section>
    </main>
  );
}

