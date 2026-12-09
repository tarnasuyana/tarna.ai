"use client";
import { useState } from "react";
import Link from "next/link";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([
    { role: "ai", text: "Halo! Saya TARNA AI. Tulis ide video kamu, saya bantu buatkan storyboardnya." },
  ]);

  function send() {
    if (!input.trim()) return;
    const userText = input;
    setMessages((m) => [...m, { role: "user", text: userText }]);
    setInput("");
    setTimeout(() => {
      setMessages((m) => [...m, { role: "ai", text: `Ide bagus! Untuk "${userText}", ini storyboardnya:\n\n1. Opening - Perkenalan suasana\n2. Tengah - Aksi utama\n3. Penutup - Ending yang berkesan\n\nMau saya buatkan prompt video lengkapnya?` }]);
    }, 600);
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
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Tulis ide video kamu..." style={{ flex: 1, padding: 14, borderRadius: 12, background: "#27272a", color: "white", border: "none" }} />
        <button onClick={send} style={{ background: "#7c3aed", color: "white", padding: "14px 20px", borderRadius: 12, border: "none", fontWeight: "bold" }}>Kirim</button>
      </div>
    </div>
  );
}
