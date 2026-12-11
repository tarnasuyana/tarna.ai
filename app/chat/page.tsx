"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../src/lib/supabase";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [token, setToken] = useState(0); // BARU - token dari Supabase
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Halo! Saya TARNA AI. Tulis ide video kamu, saya bantu buatkan storyboard dan prompt videonya, atau buat tanya tanya apa aja boleh." },
  ]);

  const fetchToken = async (email: string) => {
    const { data } = await supabase.from("user_tokens").select("total_token").eq("email", email).single();
    if (data) setToken(data.total_token);
    else {
      // Kalau user baru belum ada baris token, buatkan 0
      await supabase.from("user_tokens").insert({ email, total_token: 0 });
      setToken(0);
    }
  };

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
      if (u?.email) fetchToken(u.email);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      setAuthChecked(true);
      if (session?.user?.email) fetchToken(session.user.email);
      else setToken(0);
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
    setToken(0);
  };

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    if (!authChecked) return;
    if (!user) {
      alert("Login dengan Google dulu ya!");
      return;
    }
    // ✅ CEK TOKEN - BUKAN LAGI 20/20
    if (token < 1) {
      alert("Token kamu habis (0 Token). Beli token dulu ya di /beli biar bisa chat lagi!");
      return;
    }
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
      if (!data.reply) throw new Error("No reply");

      setMessages((prev) => [...prev, { role: "assistant", text: data.reply }]);

      // ✅ POTONG TOKEN HANYA KALAU AI BERHASIL JAWAB
      const newToken = token - 1;
      const { error } = await supabase.from("user_tokens").update({ total_token: newToken }).eq("email", user.email);
      if (!error) setToken(newToken);
      // Kalau update gagal, token tidak dipotong di layar, tapi chat tetap dapat jawaban - pengunjung tidak rugi

    } catch {
      // ❌ KALAU GAGAL, TOKEN TIDAK DIPOTONG
      setMessages((prev) => [...prev, { role: "assistant", text: "Maaf, koneksi gagal. Coba lagi. Token kamu TIDAK dipotong." }]);
    }
    setLoading(false);
  }

  return (
    <div style={{ minHeight: "100vh", background: "black", color: "white", padding: 20, fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href="/" style={{ color: "#a78bfa" }}>← Kembali</Link>
        {user ? (
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 13, color: "#d4d4d4" }}>Hi, {user.email} | 🪙 {token} Token</span>
            <button onClick={logout} style={{ background: "#27272a", color: "white", padding: "8px 14px", borderRadius: 10, border: "none", fontWeight: "bold", fontSize: 13 }}>Logout</button>
          </div>
        ) : (
          <button onClick={loginGoogle} style={{ background: "white", color: "black", padding: "8px 14px", borderRadius: 10, border: "none", fontWeight: "bold", fontSize: 13 }}>Login dengan Google</button>
        )}
      </div>

      <h1 style={{ fontSize: 28, fontWeight: "bold", marginTop: 16 }}>TARNA AI - Chat</h1>

      {/* BANNER TOKEN - BARU */}
      {user && (
        <div style={{ marginTop: 12, background: "linear-gradient(to right, #7c3aed, #2563eb)", padding: 12, borderRadius: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: "bold", fontSize: 14 }}>🪙 Token Kamu: {token} &nbsp;<span style={{ fontWeight: "normal", fontSize: 12, opacity: 0.85 }}>(1 Chat = 1 Token)</span></span>
          {token < 1 && <Link href="/beli" style={{ background: "white", color: "black", padding: "6px 12px", borderRadius: 999, fontSize: 12, fontWeight: "bold", textDecoration: "none" }}>Beli Token →</Link>}
        </div>
      )}

      {!user && authChecked && (
        <p style={{ marginTop: 10, background: "#27272a", padding: 12, borderRadius: 12, fontSize: 14 }}>
          Login dengan Google dulu ya biar bisa chat. 1 Chat = 1 Token.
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
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder={user ? (token < 1 ? "Token habis, beli dulu ya..." : "Tulis ide video kamu... (1 Token)") : "Login dulu untuk chat..."} disabled={!user} style={{ flex: 1, padding: 14, borderRadius: 12, background: "#27272a", color: "white", border: "none", opacity: !user ? 0.5 : 1 }} />
        <button onClick={send} disabled={!user || !authChecked} style={{ background: !user ? "#525252" : "#7c3aed", color: "white", padding: "14px 20px", borderRadius: 12, border: "none", fontWeight: "bold", opacity: !user ? 0.5 : 1 }}>{loading ? "..." : "Kirim (1 Token)"}</button>
      </div>
      {user && token < 5 && token >= 1 && (
        <p style={{ marginTop: 10, fontSize: 13, color: "#facc15" }}>⚠️ Token kamu tinggal {token}. <Link href="/beli" style={{ color: "#facc15", fontWeight: "bold" }}>Beli lagi</Link> biar tidak kehabisan di tengah chat.</p>
      )}
    </div>
  );
}
