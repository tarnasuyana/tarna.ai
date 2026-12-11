"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../src/lib/supabase";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [chatCount, setChatCount] = useState(0);
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Halo! Saya TARNA AI. Tulis ide video kamu, saya bantu buatkan storyboard dan prompt videonya,atau buat tanya tanya apa aja boleh." },
  ]);

  useEffect(() => {
    const logVisit = async (email: string | null) => {
      await supabase.from("visitor_logs").insert({
        email: email || "pengunjung tanpa login",
        page: "chat",
      });
    };

    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      setAuthChecked(true);
      logVisit(u?.email || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      setAuthChecked(true);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const loginGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/chat" },
    });
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    if (!authChecked) return;
    if (!user) {
      alert("Login dengan Google dulu ya!");
      return;
    }
    if (chatCount >= 20) {
      alert("Jatah chat gratis kamu habis (20/20). Besok lagi ya!");
      return;
    }
    setInput("");
    const newMessages = [...messages, { role: "user", text }];
    setMessages(newMessages);
    setLoading(true);
    setChatCount((c) => c + 1);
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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href="/" style={{ color: "#a78bfa" }}>← Kembali</Link>
        {user ? (
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 13, color: "#d4d4d4" }}>Hi, {user.email} | {chatCount}/20</span>
            <button onClick={logout} style={{ background: "#27272a", color: "white", padding: "8px 14px", borderRadius: 10, border: "none", fontWeight: "bold", fontSize: 13 }}>Logout</button>
          </div>
        ) : (
          <button onClick={loginGoogle} style={{ background: "white", color: "black", padding: "8px 14px", borderRadius: 10, border: "none", fontWeight: "bold", fontSize: 13 }}>Login dengan Google</button>
        )}
      </div>

      <h1 style={{ fontSize: 28, fontWeight: "bold", marginTop: 16 }}>TARNA AI - Chat</h1>
      {!user && authChecked && (
        <p style={{ marginTop: 10, background: "#27272a", padding: 12, borderRadius: 12, fontSize: 14 }}>
          Login dengan Google dulu ya biar bisa chat. Gratis 20 chat.
        </p>
      )}
      {!authChecked && (
        <p style={{ marginTop: 10, fontSize: 14, color: "#a1a1aa" }}>Mengecek login...</p>
      )}
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ alignSelf: msg.role === "user" ? "flex-end" : "flex-start", background: msg.role === "user" ? "#7c3aed" : "#27272a", padding: "12px 16px", borderRadius: 16, maxWidth: "85%", whiteSpace: "pre-line" }}>
            {msg.text}
          </div>
        ))}
        {loading && <div style={{ background: "#27272a", padding: "12px 16px", borderRadius: 16, alignSelf: "flex-start" }}>TARNA AI sedang mengetik...</div>}
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder={user ? "Tulis ide video kamu..." : "Login dulu untuk chat..."} disabled={!user} style={{ flex: 1, padding: 14, borderRadius: 12, background: "#27272a", color: "white", border: "none", opacity: !user ? 0.5 : 1 }} />
        <button onClick={send} disabled={!user || !authChecked} style={{ background: !user ? "#525252" : "#7c3aed", color: "white", padding: "14px 20px", borderRadius: 12, border: "none", fontWeight: "bold", opacity: !user ? 0.5 : 1 }}>{loading ? "..." : "Kirim"}</button>
      </div>
    </div>
  );
}
