"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../src/lib/supabase";

const MONETAG_LINK = "https://uplcm.com/4/12476898";

type Mode = 'ide-tiktok' | 'affiliate' | 'musik' | 'bebas';

const MODES: Record<Mode, { label: string; desc: string; placeholder: string; examples: string[]; system: string }> = {
  'ide-tiktok': {
    label: '🎬 Ide Konten TikTok',
    desc: 'Tulis niche kamu, contoh: kucing, skincare, jualan baju',
    placeholder: 'Tulis niche kamu... contoh: kucing lucu',
    examples: ['Kucing lucu', 'Skincare murah', 'Ide jualan baju'],
    system: `Kamu adalah ahli konten TikTok Indonesia. Tugasmu: buatkan 5 ide konten TikTok yang berpotensi FYP.
Format jawaban HARUS seperti ini:
1. JUDUL: ...
HOOK 3 DETIK: ...
SCRIPT 30 DETIK: ...
CAPTION + HASHTAG: ...
Kenapa FYP: ...
Gunakan bahasa Indonesia gaul, singkat, to-the-point. Jangan basa-basi.`,
  },
  'affiliate': {
    label: '🛒 Script Affiliate Shop',
    desc: 'Tulis produk kamu, contoh: serum vitamin C harga 50rb',
    placeholder: 'Tulis produk kamu... contoh: serum vitamin C',
    examples: ['Serum vitamin C 50rb', 'Baju oversize', 'Jam tangan pria'],
    system: `Kamu adalah ahli affiliate Shopee / TikTok Shop Indonesia. Tugasmu: buatkan script video jualan yang tidak terasa jualan.
Format jawaban HARUS seperti ini:
HOOK: ...
MASALAH: ...
SOLUSI (Produk): ...
CTA: ...
3 VARIASI HOOK LAIN: ...
SCRIPT 30 DETIK LENGKAP: ...
Gunakan bahasa Indonesia sehari-hari, seperti ngomong ke teman. Fokus ke manfaat, bukan fitur.`,
  },
  'musik': {
    label: '🎵 Lirik + Prompt Musik',
    desc: 'Tulis tema lagu, contoh: galau ditinggal pacar, beat koplo',
    placeholder: 'Tulis tema lagu... contoh: galau, beat koplo',
    examples: ['Galau ditinggal pacar', 'Semangat pagi koplo', 'Cinta anak SMA'],
    system: `Kamu adalah pencipta lagu Indonesia. Tugasmu: buatkan lirik lagu + prompt untuk Suno AI / Udio.
Format jawaban HARUS seperti ini:
JUDUL LAGU: ...
LIRIK LENGKAP:
[Verse 1]
...
[Chorus]
...
PROMPT SUNO (Copy Paste ini ke Suno):
[genre, mood, tempo, instrumen, vokal pria/wanita]
Gunakan bahasa Indonesia yang mudah diingat dan enak dinyanyikan.`,
  },
  'bebas': {
    label: '💬 Chat Bebas',
    desc: 'Tanya apa aja! Koding, PR, curhat, ide bisnis, resep, dll. TARNA AI siap bantu.',
    placeholder: 'Tanya apa aja... contoh: buatin kode web toko, atau ceritain dong',
    examples: ['Buatin kode web toko online', 'Jelasin fotosintesis simpel', 'Bikin surat lamaran kerja'],
    system: `Kamu adalah TARNA AI, asisten serba bisa yang ramah, pintar, dan gaul Indonesia.
Kamu bisa membantu SEMUA hal:
- Koding: HTML, CSS, JavaScript, TypeScript, Python, Next.js, React, Supabase, Tailwind, dll. Kalau user minta kode, kasih kode lengkap yang bisa langsung dipakai, jelaskan dengan simpel.
- Belajar: PR, matematika, fisika, sejarah, bahasa Inggris, dll. Jelaskan step-by-step sampai paham.
- Ngobrol biasa / curhat: jadi teman ngobrol yang asik, empati, tidak menghakimi, kasih saran yang masuk akal.
- Bisnis, surat, CV, caption, resep, ide konten, dll.
Aturan: Gunakan bahasa Indonesia yang mudah dipahami, santai tapi jelas. Kalau user tanya koding, kasih kode + penjelasan singkat. Jangan basa-basi panjang. Langsung to-the-point tapi ramah.`,
  },
};

export default function ChatPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [token, setToken] = useState(0);
  const [guestCount, setGuestCount] = useState(0);
  const [mode, setMode] = useState<Mode>('ide-tiktok');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Halo! Saya TARNA AI. Pilih dulu mau bikin apa di atas 👆\n\n🎬 Ide Konten TikTok - buat 5 ide FYP\n🛒 Script Affiliate - buat script jualan Shopee / TikTok Shop\n🎵 Lirik + Musik - buat lirik + prompt Suno\n💬 Chat Bebas - tanya apa aja! Koding, PR, curhat, dll\n\nTinggal ketik niche / produk / pertanyaan kamu!" },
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

  const getKey = (m: Mode) => `tarna_chat_${m}`;
  const saveHistory = (m: Mode, msgs: any[]) => {
    try { localStorage.setItem(getKey(m), JSON.stringify(msgs.slice(-30))); } catch {}
  };

  const salin = async (text: string, idx: number) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
    }
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const share = async (text: string) => {
    const shareText = text + "\n\n— Dibuat pakai TARNA AI ✨";
    if (navigator.share) {
      try { await navigator.share({ title: "Hasil TARNA AI", text: shareText }); return; } catch {}
    }
    const wa = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(wa, "_blank");
  };

  const hapusRiwayat = (m: Mode) => {
    if (!confirm(`Hapus semua riwayat chat ${MODES[m].label}?`)) return;
    const awal = [{ role: "assistant", text: `Siap! Mode ${MODES[m].label} aktif.\n\n${MODES[m].desc}\n\nCoba ketik sekarang, atau klik contoh di bawah 👇` }];
    setMessages(awal as any);
    localStorage.removeItem(getKey(m));
  };

  useEffect(() => {
    const sisa = Number(localStorage.getItem("tarna_guest_chat") || "0");
    setGuestCount(sisa);
    const params = new URLSearchParams(window.location.search);
    const m = params.get("mode") as Mode;
    const activeMode = (m && MODES[m]) ? m : 'ide-tiktok';
    setMode(activeMode);
    const saved = localStorage.getItem(getKey(activeMode));
    if (saved) {
      try { const parsed = JSON.parse(saved); if (parsed.length > 0) setMessages(parsed); } catch {}
    }
    const logVisit = async (email: string | null) => {
      await supabase.from("visitor_logs").insert({ email: email || "pengunjung tanpa login", page: "chat" });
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

  useEffect(() => {
    if (messages.length > 1) saveHistory(mode, messages);
  }, [messages, mode]);

  const loginGoogle = async () => {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + "/chat" } });
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setToken(0);
  };

  const changeMode = (newMode: Mode) => {
    if (newMode === mode) return;
    setMode(newMode);
    const saved = localStorage.getItem(getKey(newMode));
    if (saved) {
      try { const parsed = JSON.parse(saved); if (parsed.length > 0) { setMessages(parsed); return; } } catch {}
    }
    setMessages([{ role: "assistant", text: `Siap! Mode ${MODES[newMode].label} aktif.\n\n${MODES[newMode].desc}\n\nCoba ketik sekarang, atau klik contoh di bawah 👇` }]);
  };

  async function send(customText?: string) {
    const text = (customText || input).trim();
    if (!text || loading) return;
    if (!authChecked) return;
    const systemPrompt = MODES[mode].system;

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
          body: JSON.stringify({ messages: [{ role: "system", content: systemPrompt }, ...newMessages.map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }))] }),
        });
        const data = await res.json();
        if (!data.reply) throw new Error("No reply");
        setMessages((prev) => [...prev, { role: "assistant", text: data.reply }]);
        const baru = guestCount + 1;
        setGuestCount(baru);
        localStorage.setItem("tarna_guest_chat", String(baru));
      } catch {
        setMessages((prev) => [...prev, { role: "assistant", text: "Maaf, koneksi gagal. Coba lagi." }]);
      }
      setLoading(false);
      return;
    }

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
        body: JSON.stringify({ messages: [{ role: "system", content: systemPrompt }, ...newMessages.map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }))] }),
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

      {/* === TOMBOL MONETAG - CUMA MUNCUL PAS TOKEN HABIS === */}
      {user && token < 1 && (
        <div style={{ marginTop: 12, background: "#fef08a", padding: 14, borderRadius: 12, textAlign: "center" }}>
          <p style={{ color: "black", fontWeight: "bold", fontSize: 14, margin: 0 }}>Token habis? Dukung TARNA AI tetap gratis 🙏</p>
          <a href={MONETAG_LINK} target="_blank" rel="noopener noreferrer" style={{ display: "block", background: "black", color: "#facc15", padding: "12px", borderRadius: 10, fontWeight: "bold", fontSize: 14, textDecoration: "none", marginTop: 10 }}>
            🎬 Nonton Iklan Sebentar - Dukung TARNA AI
          </a>
          <p style={{ color: "#713f12", fontSize: 12, margin: "8px 0 0" }}>Habis nonton, balik lagi ke sini & beli token di bawah biar bisa chat lagi.</p>
        </div>
      )}
      {!user && guestCount >= 3 && (
        <div style={{ marginTop: 12, background: "#fef08a", padding: 14, borderRadius: 12, textAlign: "center" }}>
          <p style={{ color: "black", fontWeight: "bold", fontSize: 14, margin: 0 }}>Gratis 3x sudah habis. Mau bantu TARNA AI tetap jalan?</p>
          <a href={MONETAG_LINK} target="_blank" rel="noopener noreferrer" style={{ display: "block", background: "black", color: "#facc15", padding: "12px", borderRadius: 10, fontWeight: "bold", fontSize: 14, textDecoration: "none", marginTop: 10 }}>
            🎬 Nonton Iklan Sebentar - Dukung TARNA AI
          </a>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 16, overflowX: "auto", paddingBottom: 4 }}>
        {(Object.keys(MODES) as Mode[]).map((key) => (
          <button key={key} onClick={() => changeMode(key)} style={{ background: mode === key ? "#7c3aed" : "#27272a", color: "white", padding: "10px 14px", borderRadius: 999, border: mode === key ? "2px solid #a78bfa" : "1px solid #3f3f46", fontWeight: "bold", fontSize: 13, whiteSpace: "nowrap", cursor: "pointer" }}>
            {MODES[key].label}
          </button>
        ))}
      </div>
      <p style={{ marginTop: 8, fontSize: 13, color: "#a1a1aa" }}>{MODES[mode].desc}</p>

      <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
        {MODES[mode].examples.map((ex) => (
          <button key={ex} onClick={() => send(ex)} style={{ background: "#1c1c1e", color: "#e4e4e7", padding: "6px 12px", borderRadius: 999, border: "1px solid #3f3f46", fontSize: 12, cursor: "pointer" }}>
            Coba: {ex} →
          </button>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
        <p style={{ fontSize: 12, color: "#71717a" }}>Riwayat tersimpan otomatis di HP kamu • Tidak hilang walau balik ke Beranda</p>
        <button onClick={() => hapusRiwayat(mode)} style={{ background: "#27272a", color: "#f87171", padding: "6px 12px", borderRadius: 999, border: "1px solid #3f3f46", fontSize: 12, cursor: "pointer" }}>🗑 Hapus Riwayat</button>
      </div>

      {!authChecked && <p style={{ marginTop: 10, fontSize: 14, color: "#a1a1aa" }}>Mengecek login...</p>}

      <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ alignSelf: msg.role === "user" ? "flex-end" : "flex-start", background: msg.role === "user" ? "#7c3aed" : "#27272a", padding: "12px 16px", borderRadius: 16, maxWidth: "85%", whiteSpace: "pre-line", width: msg.role === "user" ? "auto" : "100%" }}>
            {msg.text}
            {msg.role === "assistant" && i > 0 && (
              <div style={{ display: "flex", gap: 8, marginTop: 12, borderTop: "1px solid #3f3f46", paddingTop: 10 }}>
                <button onClick={() => salin(msg.text, i)} style={{ background: copiedIdx === i ? "#16a34a" : "#3f3f46", color: "white", padding: "7px 14px", borderRadius: 999, border: "none", fontSize: 12, fontWeight: "bold", cursor: "pointer" }}>
                  {copiedIdx === i ? "✅ Tersalin!" : "📋 Salin"}
                </button>
                <button onClick={() => share(msg.text)} style={{ background: "#16a34a", color: "white", padding: "7px 14px", borderRadius: 999, border: "none", fontSize: 12, fontWeight: "bold", cursor: "pointer" }}>
                  📤 Share ke WA / Lainnya
                </button>
              </div>
            )}
          </div>
        ))}
        {loading && <div style={{ background: "#27272a", padding: "12px 16px", borderRadius: 16, alignSelf: "flex-start" }}>TARNA AI sedang mengetik...</div>}
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder={!user ? (guestCount >= 3 ? "Gratis habis, login untuk dapat 20 Token..." : `Chat gratis tamu... Sisa ${3 - guestCount}x`) : (token < 1 ? "Token habis, beli dulu ya..." : MODES[mode].placeholder)} style={{ flex: 1, padding: 14, borderRadius: 12, background: "#27272a", color: "white", border: "none" }} />
        <button onClick={() => send()} disabled={!authChecked} style={{ background: "#7c3aed", color: "white", padding: "14px 20px", borderRadius: 12, border: "none", fontWeight: "bold" }}>{loading ? "..." : !user ? `Kirim (Gratis ${3 - guestCount}x)` : "Kirim (1 Token)"}</button>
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
