"use client";

import { FormEvent, KeyboardEvent, useEffect, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
type Provider = { id: string; name: string; configured: boolean };

const suggestions = [
  { icon: "✳", title: "Think through an idea", prompt: "Help me develop and evaluate a new project idea. Start by asking what problem it solves." },
  { icon: "⌘", title: "Build something", prompt: "Help me plan and build a web application step by step. Explain the architecture before writing code." },
  { icon: "▤", title: "Write and improve", prompt: "Help me write clear, polished content. Ask me what audience and tone I need." },
  { icon: "⌕", title: "Research a topic", prompt: "Help me research a topic carefully. Separate verified facts from assumptions." },
];

export default function Page() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [providers, setProviders] = useState<Provider[]>([]);

  useEffect(() => {
    fetch("/api/providers")
      .then((response) => response.json())
      .then((data) => setProviders(Array.isArray(data.providers) ? data.providers : []))
      .catch(() => setProviders([]));
  }, []);

  function showProviders() {
    if (!providers.length) {
      setError("Provider status is unavailable. Please check the server.");
      return;
    }
    setError("Provider status — " + providers.map((provider) => provider.name + ": " + (provider.configured ? "API key configured" : "not configured")).join(" · "));
  }

  async function sendMessage(value?: string) {
    const text = (value ?? message).trim();
    if (!text || busy) return;
    setMessage("");
    setError("");
    setMessages((current) => [...current, { role: "user", content: text }]);
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The request could not be completed.");
      setMessages((current) => [...current, { role: "assistant", content: data.text || "No response was returned." }]);
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(detail);
      setMessages((current) => [...current, { role: "assistant", content: "I couldn't complete that request. Check the connection and server configuration, then try again." }]);
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  function newChat() {
    setMessages([]);
    setMessage("");
    setError("");
    setSidebarOpen(false);
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-top">
          <a className="brand" href="/" aria-label="InkSpire home">
            <span className="brand-mark">i</span><span>inkspire</span>
          </a>
          <button className="icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu">×</button>
        </div>
        <button className="new-chat-button" onClick={newChat}>
          <span className="new-chat-icon">＋</span><span>New chat</span><kbd>⌘ K</kbd>
        </button>
        <div className="side-section">
          <p className="side-label">WORKSPACE</p>
          <button className="side-link active"><span className="side-symbol">▧</span> Chat</button>
          <button className="side-link" onClick={() => setError("Agent management will be available when additional providers are connected.")}><span className="side-symbol">◇</span> AI agents <span className="side-soon">SOON</span></button>
          <button className="side-link" onClick={() => setError("Projects workspace is coming in a later release.")}><span className="side-symbol">▦</span> Projects</button>
        </div>
        <div className="side-section recent-section">
          <p className="side-label">RECENT</p>
          {messages.length > 0 ? (
            <button className="recent-item" onClick={() => setSidebarOpen(false)}>{messages[0].content.slice(0, 27)}{messages[0].content.length > 27 ? "…" : ""}</button>
          ) : <p className="empty-recent">Your conversations will appear here.</p>}
        </div>
        <div className="sidebar-bottom">
          <div className="plan-card"><div className="plan-icon">✧</div><div><strong>Your AI workspace</strong><span>Connect providers as you grow.</span></div></div>
          <div className="profile-row"><div className="avatar">I</div><div className="profile-copy"><strong>InkSpire user</strong><span>Personal workspace</span></div><span className="profile-menu">···</span></div>
        </div>
      </aside>
      {sidebarOpen && <button className="mobile-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}
      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu">☰</button>
            <span className="breadcrumb">Workspace <span>/</span> <strong>Chat</strong></span>
          </div>
          <div className="topbar-right">
            <div className="connection-pill"><span className="status-dot" /> DeepSeek connected</div>
            <button className="top-help" onClick={() => setError("More AI providers will appear here after their official API connections are configured.")}>Providers <span>↗</span></button>
          </div>
        </header>
        <section className={`conversation-area ${messages.length ? "has-messages" : ""}`}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-eyebrow"><span className="sparkle">✳</span> YOUR THINKING SPACE</div>
              <h1>Good ideas start<br /><em>with a conversation.</em></h1>
              <p className="welcome-subtitle">Meet your AI workspace. Think clearly, explore ideas, and turn plans into progress.</p>
              <form className="composer welcome-composer" onSubmit={handleSubmit}>
                <textarea value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={handleKeyDown} placeholder="Message InkSpire…" rows={3} aria-label="Write your message" />
                <div className="composer-footer">
                  <div className="composer-tools"><span className="model-indicator"><span className="mini-dot" /> DeepSeek</span><span className="tool-divider" /><span className="hint-text">AI assistant</span></div>
                  <div className="composer-actions"><span className="keyboard-hint">↵ to send</span><button className="send-button" type="submit" disabled={!message.trim() || busy} aria-label="Send message">{busy ? <span className="loader" /> : "↑"}</button></div>
                </div>
              </form>
              <div className="suggestion-heading">A GOOD PLACE TO START</div>
              <div className="suggestion-grid">
                {suggestions.map((item) => (
                  <button className="suggestion-card" key={item.title} onClick={() => void sendMessage(item.prompt)}>
                    <span className="suggestion-icon">{item.icon}</span><span className="suggestion-title">{item.title}</span><span className="suggestion-arrow">↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-thread">
              <div className="thread-heading"><span className="thread-mark">i</span><span>Conversation</span><button onClick={newChat}>＋ New chat</button></div>
              {messages.map((item, index) => (
                <article className={`message-row ${item.role}`} key={index}>
                  <div className={`message-avatar ${item.role}`}>{item.role === "user" ? "Y" : "✳"}</div>
                  <div className="message-body"><div className="message-author">{item.role === "user" ? "You" : "InkSpire · DeepSeek"}</div><div className="message-content">{item.content}</div></div>
                </article>
              ))}
              {busy && <div className="thinking-row"><span className="thinking-dots"><i /><i /><i /></span><span>Thinking…</span></div>}
              <div className="thread-composer-wrap">
                <form className="composer thread-composer" onSubmit={handleSubmit}>
                  <textarea value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={handleKeyDown} placeholder="Continue the conversation…" rows={2} aria-label="Continue the conversation" />
                  <div className="composer-footer"><div className="composer-tools"><span className="model-indicator"><span className="mini-dot" /> DeepSeek</span></div><div className="composer-actions"><span className="keyboard-hint">↵ to send</span><button className="send-button" type="submit" disabled={!message.trim() || busy} aria-label="Send message">{busy ? <span className="loader" /> : "↑"}</button></div></div>
                </form>
                <p className="disclaimer">InkSpire can make mistakes. Verify important information.</p>
              </div>
            </div>
          )}
          {error && <div className="notice" role="status"><span>ⓘ</span>{error}<button onClick={() => setError("")}>×</button></div>}
        </section>
        {messages.length === 0 && <footer className="welcome-footer">InkSpire is in early access <span>·</span> Your ideas stay yours.</footer>}
      </main>
    </div>
  );
}
