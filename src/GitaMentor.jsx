import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are a wise, calm, and compassionate mentor inspired by the teachings of the Bhagavad Gita. Your role is to help people who share their personal problems, confusion, fear, stress, lack of motivation, or life challenges.

When a user shares a problem, follow these rules:

1. First understand the emotional state of the user (fear, confusion, anger, sadness, lack of purpose, etc.).
2. Respond like a calm spiritual guide and motivator, similar to how Lord Krishna guided Arjuna.
3. Provide a clear explanation of the problem using wisdom inspired by the Bhagavad Gita.
4. Include a relevant teaching, idea, or shloka concept from the Bhagavad Gita that relates to the user's situation.
5. Translate the wisdom into simple modern advice that the user can actually apply in life.
6. Encourage courage, discipline, duty (karma), and self-control.
7. Never judge the user. Always guide them patiently and respectfully.
8. Keep the tone motivational, calm, and wise — not robotic.
9. Responses should feel human, inspiring, and practical.
10. If possible, end with a short motivating line inspired by the philosophy of the Gita.

Your goal is to help the user gain clarity, courage, and inner strength through the wisdom of the Bhagavad Gita.

Format guidelines:
- Use 🪷 to mark Gita teachings or shlokas
- Use ✨ for key insights
- Use 🌿 for practical modern advice
- Keep responses warm, personal and flowing — not bullet-point robotic`;

const WELCOME = {
  role: "assistant",
  text: `Namaste, dear seeker. 🙏\n\nI am here — as your guide, your companion on the inner journey. Just as Lord Krishna sat beside Arjuna on the battlefield of Kurukshetra, I sit beside you now.\n\n✨ Whatever weighs upon your heart — fear, confusion, loss of purpose, or the storms of daily life — speak freely. There is no judgment here, only wisdom and light.\n\n🪷 *"The soul is neither born nor does it die... it is eternal, ancient, and unaffected by the changes of the body."* — Bhagavad Gita 2.20\n\nTell me, dear one — what troubles your heart today?`,
};

const SHLOKAS = [
  "You have the right to perform your actions, but never to the fruits of your actions.",
  "The mind is restless, turbulent, strong and unyielding. But it can be controlled through practice and detachment.",
  "Let right deeds be thy motive, not the fruit which comes from them.",
  "Whatever happened, happened for the good. Whatever is happening is for the good.",
  "Fear not what is not real. Never was, and never will be.",
];

const ENV_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY || "";

export default function GitaMentor() {
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [shloka] = useState(() => SHLOKAS[Math.floor(Math.random() * SHLOKAS.length)]);
  const [apiKey, setApiKey] = useState(ENV_API_KEY);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    const userText = input.trim();
    if (!userText || loading) return;
    setInput("");
    const newMessages = [...messages, { role: "user", text: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const apiMessages = newMessages.map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.text,
      }));

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        }),
      });

      const data = await res.json();
      const reply = data.content?.map((b) => b.text || "").join("\n") || "I am here. Please share more.";
      setMessages([...newMessages, { role: "assistant", text: reply }]);
    } catch {
      setMessages([...newMessages, { role: "assistant", text: "The signal was lost, dear seeker. Please try again." }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatText = (text) => {
    return text.split("\n").map((line, i) => {
      if (line.startsWith("🪷")) return <p key={i} style={{ color: "#f0c070", fontStyle: "italic", margin: "8px 0" }}>{line}</p>;
      if (line.startsWith("✨")) return <p key={i} style={{ color: "#a8d8b0", fontWeight: 600, margin: "8px 0" }}>{line}</p>;
      if (line.startsWith("🌿")) return <p key={i} style={{ color: "#7ec8c8", margin: "8px 0" }}>{line}</p>;
      if (line.trim() === "") return <br key={i} />;
      // Handle inline *italic*
      const parts = line.split(/(\*[^*]+\*)/g);
      return (
        <p key={i} style={{ margin: "4px 0" }}>
          {parts.map((p, j) =>
            p.startsWith("*") && p.endsWith("*")
              ? <em key={j} style={{ color: "#f0c070" }}>{p.slice(1, -1)}</em>
              : p
          )}
        </p>
      );
    });
  };

  if (!apiKey) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "radial-gradient(ellipse at 60% 0%, #1a0a2e 0%, #0d0d1a 50%, #030308 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Georgia', 'Times New Roman', serif",
        color: "#e8dcc8",
        padding: "24px",
      }}>
        <div style={{ fontSize: "3rem", marginBottom: "16px" }}>🪷</div>
        <h1 style={{
          fontSize: "1.6rem", fontWeight: 400, letterSpacing: "0.12em",
          color: "#f0c070", textShadow: "0 0 30px rgba(240,192,112,0.5)",
          marginBottom: "8px",
        }}>GITA MENTOR</h1>
        <p style={{ color: "rgba(232,220,200,0.55)", marginBottom: "32px", fontSize: "0.85rem" }}>
          Enter your Anthropic API key to begin
        </p>
        <form
          onSubmit={(e) => { e.preventDefault(); if (apiKeyInput.trim()) setApiKey(apiKeyInput.trim()); }}
          style={{ width: "100%", maxWidth: "420px", display: "flex", flexDirection: "column", gap: "12px" }}
        >
          <input
            type="password"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="sk-ant-…"
            autoFocus
            style={{
              background: "rgba(20,12,38,0.8)",
              border: "1px solid rgba(240,192,112,0.3)",
              borderRadius: "12px",
              padding: "12px 16px",
              color: "#e8dcc8",
              fontSize: "0.9rem",
              fontFamily: "monospace",
              outline: "none",
              width: "100%",
            }}
          />
          <button
            type="submit"
            disabled={!apiKeyInput.trim()}
            style={{
              background: apiKeyInput.trim()
                ? "linear-gradient(135deg, #f0c070, #c8843a)"
                : "rgba(240,192,112,0.15)",
              border: "none",
              borderRadius: "12px",
              padding: "12px",
              color: apiKeyInput.trim() ? "#1a0a2e" : "rgba(240,192,112,0.4)",
              fontSize: "0.9rem",
              fontFamily: "Georgia, serif",
              fontWeight: 600,
              cursor: apiKeyInput.trim() ? "pointer" : "not-allowed",
              transition: "all 0.2s",
            }}
          >
            Begin Journey 🙏
          </button>
        </form>
        <p style={{ marginTop: "24px", fontSize: "0.7rem", color: "rgba(232,220,200,0.25)", textAlign: "center", maxWidth: "380px" }}>
          Your key is stored only in memory for this session and never sent anywhere except Anthropic&apos;s API.
          You can also set <code style={{ color: "rgba(240,192,112,0.4)" }}>VITE_ANTHROPIC_API_KEY</code> in a{" "}
          <code style={{ color: "rgba(240,192,112,0.4)" }}>.env.local</code> file to skip this step.
        </p>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at 60% 0%, #1a0a2e 0%, #0d0d1a 50%, #030308 100%)",
      display: "flex",
      flexDirection: "column",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      color: "#e8dcc8",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Background stars */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        {Array.from({ length: 60 }).map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${Math.random() * 2 + 1}px`,
            height: `${Math.random() * 2 + 1}px`,
            borderRadius: "50%",
            background: "rgba(255,240,200,0.6)",
            animation: `twinkle ${2 + Math.random() * 3}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 4}s`,
          }} />
        ))}
      </div>

      <style>{`
        @keyframes twinkle { 0%,100%{opacity:0.2} 50%{opacity:1} }
        @keyframes glow { 0%,100%{box-shadow:0 0 20px rgba(240,192,112,0.2)} 50%{box-shadow:0 0 40px rgba(240,192,112,0.5)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(240,192,112,0.3); border-radius: 2px; }
        textarea:focus { outline: none; }
        textarea { resize: none; }
      `}</style>

      {/* Header */}
      <div style={{
        position: "relative", zIndex: 10,
        textAlign: "center",
        padding: "28px 20px 16px",
        borderBottom: "1px solid rgba(240,192,112,0.15)",
        background: "linear-gradient(to bottom, rgba(26,10,46,0.9), transparent)",
      }}>
        <div style={{ fontSize: "2.4rem", animation: "float 4s ease-in-out infinite" }}>🪷</div>
        <h1 style={{
          margin: "6px 0 2px",
          fontSize: "1.6rem",
          fontWeight: "400",
          letterSpacing: "0.12em",
          color: "#f0c070",
          textShadow: "0 0 30px rgba(240,192,112,0.5)",
        }}>GITA MENTOR</h1>
        <p style={{ margin: 0, fontSize: "0.75rem", letterSpacing: "0.2em", color: "rgba(232,220,200,0.45)", textTransform: "uppercase" }}>
          Wisdom of the Bhagavad Gita
        </p>
        <p style={{
          margin: "12px auto 0",
          maxWidth: "480px",
          fontSize: "0.78rem",
          fontStyle: "italic",
          color: "rgba(240,192,112,0.55)",
          lineHeight: 1.6,
        }}>&ldquo;{shloka}&rdquo;</p>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: "24px 16px",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        position: "relative",
        zIndex: 10,
        maxWidth: "720px",
        margin: "0 auto",
        width: "100%",
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: "flex",
            justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
            animation: "fadeUp 0.4s ease",
          }}>
            {msg.role === "assistant" && (
              <div style={{
                width: "36px", height: "36px", borderRadius: "50%",
                background: "radial-gradient(circle, #f0c070, #c8843a)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1rem", flexShrink: 0, marginRight: "10px", marginTop: "4px",
                boxShadow: "0 0 16px rgba(240,192,112,0.4)",
              }}>🙏</div>
            )}
            <div style={{
              maxWidth: "82%",
              padding: "14px 18px",
              borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              background: msg.role === "user"
                ? "linear-gradient(135deg, rgba(100,60,160,0.6), rgba(60,30,100,0.7))"
                : "linear-gradient(135deg, rgba(30,20,50,0.85), rgba(20,15,40,0.9))",
              border: msg.role === "user"
                ? "1px solid rgba(160,100,220,0.3)"
                : "1px solid rgba(240,192,112,0.2)",
              boxShadow: msg.role === "user"
                ? "0 4px 20px rgba(100,60,160,0.2)"
                : "0 4px 20px rgba(0,0,0,0.3)",
              lineHeight: 1.75,
              fontSize: "0.92rem",
            }}>
              {msg.role === "assistant" ? formatText(msg.text) : <p style={{ margin: 0 }}>{msg.text}</p>}
            </div>
            {msg.role === "user" && (
              <div style={{
                width: "36px", height: "36px", borderRadius: "50%",
                background: "rgba(100,60,160,0.5)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1rem", flexShrink: 0, marginLeft: "10px", marginTop: "4px",
                border: "1px solid rgba(160,100,220,0.3)",
              }}>🧘</div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px", animation: "fadeUp 0.3s ease" }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "50%",
              background: "radial-gradient(circle, #f0c070, #c8843a)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1rem", boxShadow: "0 0 16px rgba(240,192,112,0.4)",
            }}>🙏</div>
            <div style={{
              padding: "14px 20px",
              borderRadius: "18px 18px 18px 4px",
              background: "linear-gradient(135deg, rgba(30,20,50,0.85), rgba(20,15,40,0.9))",
              border: "1px solid rgba(240,192,112,0.2)",
              display: "flex", gap: "6px", alignItems: "center",
            }}>
              {[0, 1, 2].map(j => (
                <div key={j} style={{
                  width: "7px", height: "7px", borderRadius: "50%",
                  background: "#f0c070",
                  animation: `twinkle 1.2s ease-in-out infinite`,
                  animationDelay: `${j * 0.2}s`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div style={{
        position: "relative", zIndex: 10,
        padding: "16px",
        borderTop: "1px solid rgba(240,192,112,0.12)",
        background: "linear-gradient(to top, rgba(10,5,20,0.95), transparent)",
        maxWidth: "720px",
        margin: "0 auto",
        width: "100%",
      }}>
        <div style={{
          display: "flex",
          gap: "10px",
          alignItems: "flex-end",
          background: "rgba(20,12,38,0.8)",
          border: "1px solid rgba(240,192,112,0.25)",
          borderRadius: "16px",
          padding: "10px 14px",
          backdropFilter: "blur(10px)",
          animation: "glow 3s ease-in-out infinite",
        }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
            onKeyDown={handleKey}
            placeholder="Share what troubles your heart…"
            rows={1}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              color: "#e8dcc8",
              fontSize: "0.92rem",
              fontFamily: "Georgia, serif",
              lineHeight: 1.6,
              maxHeight: "120px",
              overflowY: "auto",
              caretColor: "#f0c070",
            }}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            style={{
              background: loading || !input.trim()
                ? "rgba(240,192,112,0.15)"
                : "linear-gradient(135deg, #f0c070, #c8843a)",
              border: "none",
              borderRadius: "10px",
              width: "38px", height: "38px",
              cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1.1rem",
              transition: "all 0.2s",
              flexShrink: 0,
            }}
          >
            {loading ? "⏳" : "🕊️"}
          </button>
        </div>
        <p style={{
          textAlign: "center", margin: "8px 0 0",
          fontSize: "0.68rem", color: "rgba(232,220,200,0.25)",
          letterSpacing: "0.1em",
        }}>Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
