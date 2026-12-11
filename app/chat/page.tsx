"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../src/lib/supabase";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [token, setToken] = useState(0);
  const [guestCount, setGuestCount] = useState(0); // BARU - hitung chat tamu
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Halo! Saya TARNA AI. Tulis ide video kamu, saya bantu buatkan storyboard dan prompt videonya, atau buat tanya tanya apa aja boleh." },
  ]);

  const fetchToken = async (email: string) => {
    const { data } = await supabase.from("user_tokens").select("total_token").eq("email", email).single();
    if (data) {
      setToken(data.total_token);
    } else {
      await supabase.from("user_tokens").insert({ email, total_token: 20 });
      setToken(20);
    }
  };

  useEffect(() => {
    // BACA SISA CHAT GRATIS TAMU DARI HP PENGUNJUNG
    const sisa = Number(localStorage.getItem("tarna_guest_chat") || "0");
    setGuestCount(sisa);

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

    // JALUR TAMU - BELUM LOGIN, GRATIS 3x
    if (!user) {
      if (guestCount >= 3) {
        alert("Gratis 3x chat kamu sudah habis! Login dengan Google dulu ya biar dapat 20 Token Gratis!");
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
        // TAMBAH HITUNGAN TAMU
        const baru = guestCount + 1;
        setGuestCount(baru);
        localStorage.setItem("tarna_guest_chat", String(baru));
      } catch {
        setMessages((prev) => [...prev, { role: "assistant", text: "Maaf, koneksi gagal. Coba lagi." }]);
      }
      setLoading(false);
      return;
    }

    // JALUR LOGIN - PAKAI TOKEN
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
      const newToken = token - 1;
      const { error } = await supabase.from("user_tokens").update({ total_token: newToken }).eq("email", user.email);
      if (!error) setToken(newToken);
    } catch {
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

      {user ? (
        <div style={{ marginTop: 12, background: "linear-gradient(to right, #7c3aed, #2563eb)", padding: 12, borderRadius: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: "bold", fontSize: 14 }}>🪙 Token Kamu: {token} &nbsp;<span style={{ fontWeight: "normal", fontSize: 12, opacity: 0.85 }}>(1 Chat = 1 Token)</span></span>
          {token < 1 && <Link href="/beli" style={{ background: "white", color: "black", padding: "6px 12px", borderRadius: 999, fontSize: 12, fontWeight: "bold", textDecoration: "none" }}>Beli Token →</Link>}
        </div>
      ) : (
        <div style={{ marginTop: 12, background: "#27272a", padding: 12, borderRadius: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: "bold", fontSize: 14 }}>🎁 Mode Tamu: Sisa {3 - guestCount} / 3 Chat Gratis {guestCount >= 3 ? "- Habis, login untuk dapat 20 Token!" : ""}</span>
          {guestCount >= 3 && <button onClick={loginGoogle} style={{ background: "white", color: "black", padding: "6px 12px", borderRadius: 999, fontSize: 12, fontWeight: "bold", border: "none" }}>Login - Dapat 20 Gratis →</button>}
        </div>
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
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder={!user ? (guestCount >= 3 ? "Gratis habis, login untuk dapat 20 Token..." : `Chat gratis tamu... Sisa ${3 - guestCount}x`) : (token < 1 ? "Token habis, beli dulu ya..." : "Tulis ide video kamu... (1 Token)")} style={{ flex: 1, padding: 14, borderRadius: 12, background: "#27272a", color: "white", border: "none" }} />
        <button onClick={send} disabled={!authChecked} style={{ background: "#7c3aed", color: "white", padding: "14px 20px", borderRadius: 12, border: "none", fontWeight: "bold" }}>{loading ? "..." : !user ? `Kirim (Gratis ${3 - guestCount}x)` : "Kirim (1 Token)"}</button>
      </div>
      {!user && guestCount >= 3 && (
        <p style={{ marginTop: 10, fontSize: 13, color: "#facc15" }}>⚠️ Gratis 3x kamu sudah habis. <button onClick={loginGoogle} style={{ color: "#facc15", fontWeight: "bold", background: "none", border: "none", textDecoration: "underline", cursor: "pointer" }}>Login dengan Google</button> biar dapat 20 Token Gratis!</p>
      )}
      {user && token < 5 && token >= 1 && (
        <p style={{ marginTop: 10, fontSize: 13, color: "#facc15" }}>⚠️ Token kamu tinggal {token}. <Link href="/beli" style={{ color: "#facc15", fontWeight: "bold" }}>Beli lagi</Link> biar tidak kehabisan di tengah chat.</p>
      )}
    </div>
  );
}
