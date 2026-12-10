"use client";
import { useState } from "react";
import Link from "next/link";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Halo! Saya TARNA AI. Tulis ide video kamu, saya bantu buatkan storyboard dan prompt videonya,atau buat tanya tanya apa aja boleh." },
  ]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    const newMessages = [...messages, { role: "user", text }];
    setMessages(newMessages);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages.map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text })) }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", text: "Maaf, koneksi gagal. Coba lagi." }]);
    }
    setLoading(false);
  }

  return (
    <div style={{ minHeight: "100vh", background: "black", color: "white", padding: 20, fontFamily: "sans-serif" }}>
      <Link href="/" style={{ color: "#a78bfa" }}>← Kembali</Link>
      <h1 style={{ fontSize: 28, fontWeight: "bold", marginTop: 16 }}>TARNA AI - Chat</h1>
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ alignSelf: msg.role === "user" ? "flex-end" : "flex-start", background: msg.role === "user" ? "#7c3aed" : "#27272a", padding: "12px 16px", borderRadius: 16, maxWidth: "85%", whiteSpace: "pre-line" }}>
            {msg.text}
          </div>
        ))}
        {loading && <div style={{ background: "#27272a", padding: "12px 16px", borderRadius: 16, alignSelf: "flex-start" }}>TARNA AI sedang mengetik...</div>}
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder="Tulis ide video kamu..." style={{ flex: 1, padding: 14, borderRadius: 12, background: "#27272a", color: "white", border: "none" }} />
        <button onClick={send} style={{ background: "#7c3aed", color: "white", padding: "14px 20px", borderRadius: 12, border: "none", fontWeight: "bold" }}>{loading ? "..." : "Kirim"}</button>
      </div>
    </div>
  );
}
