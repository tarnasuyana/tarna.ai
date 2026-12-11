"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "../../src/lib/supabase";

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState(0);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const u = session?.user;
      if (!u) { window.location.href = "/chat"; return; }
      setUser(u);

      // 1. TOKEN
      const { data: t } = await supabase.from("user_tokens").select("total_token").eq("email", u.email).single();
      if (t) setToken(t.total_token);

      // 2. RIWAYAT PEMBELIAN
      const { data: p } = await supabase.from("payment_proofs").select("*").eq("email", u.email).order("created_at", { ascending: false }).limit(10);
      if (p) setPurchases(p);

      // 3. RIWAYAT CHAT - dari HP (localStorage)
      const saved = JSON.parse(localStorage.getItem("tarna_chat_history") || "[]");
      setChats(saved.slice(-5).reverse());
      setLoading(false);
    };
    load();
  }, []);

  const logout = async () => { await supabase.auth.signOut(); window.location.href = "/"; };

  if (loading) return <div style={{ background: "black", color: "white", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>Memuat Dashboard...</div>;

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0a", color: "white", fontFamily: "sans-serif", padding: 20 }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        {/* HEADER */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/" style={{ color: "#a78bfa", textDecoration: "none", fontSize: 14 }}>← Beranda</Link>
          <button onClick={logout} style={{ background: "#27272a", color: "white", border: "none", padding: "8px 14px", borderRadius: 999, fontSize: 13, fontWeight: "bold" }}>Logout</button>
        </div>

        <h1 style={{ fontSize: 26, fontWeight: "800", marginTop: 18 }}>Halo, {user?.email?.split("@")[0]} 👋</h1>
        <p style={{ color: "#a1a1aa", fontSize: 13, marginTop: 4 }}>{user?.email}</p>

        {/* KARTU TOKEN - UTAMA */}
        <div style={{ marginTop: 20, background: "linear-gradient(135deg, #7c3aed, #2563eb, #db2777)", padding: 20, borderRadius: 20, boxShadow: "0 10px 30px rgba(124,58,237,0.4)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p style={{ fontSize: 12, opacity: 0.85 }}>Total Token Kamu</p>
              <p style={{ fontSize: 42, fontWeight: "800", lineHeight: 1 }}>🪙 {token}</p>
              <p style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>1 Chat = 1 Token • Berlaku selamanya</p>
            </div>
            <div style={{ background: "rgba(255,255,255,0.2)", padding: "10px 14px", borderRadius: 14, textAlign: "center" }}>
              <p style={{ fontSize: 11 }}>Status</p>
              <p style={{ fontWeight: "bold", fontSize: 13 }}>{token > 0 ? "✅ Aktif" : "⚠️ Habis"}</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <Link href="/chat" style={{ flex: 1, background: "white", color: "black", textAlign: "center", padding: 12, borderRadius: 12, fontWeight: "bold", fontSize: 14, textDecoration: "none" }}>💬 Mulai Chat</Link>
            <Link href="/beli" style={{ flex: 1, background: "black", color: "white", textAlign: "center", padding: 12, borderRadius: 12, fontWeight: "bold", fontSize: 14, textDecoration: "none", border: "1px solid rgba(255,255,255,0.3)" }}>🛒 Beli Token</Link>
          </div>
        </div>

        {/* STATISTIK KECIL */}
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          <div style={{ flex: 1, background: "#18181b", padding: 14, borderRadius: 16, textAlign: "center" }}>
            <p style={{ fontSize: 20, fontWeight: "bold" }}>{purchases.length}</p>
            <p style={{ fontSize: 11, color: "#a1a1aa" }}>Total Pembelian</p>
          </div>
          <div style={{ flex: 1, background: "#18181b", padding: 14, borderRadius: 16, textAlign: "center" }}>
            <p style={{ fontSize: 20, fontWeight: "bold" }}>{purchases.filter((x: any) => x.status === "approved" || x.status === "disetujui").length}</p>
            <p style={{ fontSize: 11, color: "#a1a1aa" }}>Disetujui</p>
          </div>
          <div style={{ flex: 1, background: "#18181b", padding: 14, borderRadius: 16, textAlign: "center" }}>
            <p style={{ fontSize: 20, fontWeight: "bold" }}>{chats.length}</p>
            <p style={{ fontSize: 11, color: "#a1a1aa" }}>Chat Terakhir</p>
          </div>
        </div>

        {/* RIWAYAT PEMBELIAN */}
        <h2 style={{ fontSize: 17, fontWeight: "bold", marginTop: 24 }}>📦 Riwayat Pembelian</h2>
        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 10 }}>
          {purchases.length === 0 ? (
            <div style={{ background: "#18181b", padding: 16, borderRadius: 16, color: "#a1a1aa", fontSize: 13, textAlign: "center" }}>
              Belum ada pembelian.<br /><Link href="/beli" style={{ color: "#a78bfa", fontWeight: "bold" }}>Beli Token pertama kamu →</Link>
            </div>
          ) : purchases.map((p: any, i: number) => (
            <div key={i} style={{ background: "#18181b", padding: 14, borderRadius: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ fontWeight: "bold", fontSize: 14 }}>🪙 {p.token_amount || p.jumlah_token || "?"} Token • {p.package_name || p.paket || "Paket Token"}</p>
                <p style={{ fontSize: 12, color: "#a1a1aa" }}>{new Date(p.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} • {p.payment_method || "Transfer"}</p>
              </div>
              <span style={{ fontSize: 11, fontWeight: "bold", padding: "6px 10px", borderRadius: 999, background: (p.status === "approved" || p.status === "disetujui") ? "#14532d" : p.status === "rejected" ? "#7f1d1d" : "#854d0e", color: (p.status === "approved" || p.status === "disetujui") ? "#bbf7d0" : p.status === "rejected" ? "#fecaca" : "#fef08a" }}>
                {(p.status === "approved" || p.status === "disetujui") ? "✅ Disetujui" : p.status === "rejected" ? "❌ Ditolak" : "⏳ Menunggu"}
              </span>
            </div>
          ))}
        </div>

        {/* RIWAYAT CHAT */}
        <h2 style={{ fontSize: 17, fontWeight: "bold", marginTop: 24 }}>💬 Riwayat Chat Terakhir</h2>
        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 10 }}>
          {chats.length === 0 ? (
            <div style={{ background: "#18181b", padding: 16, borderRadius: 16, color: "#a1a1aa", fontSize: 13, textAlign: "center" }}>
              Belum ada chat.<br /><Link href="/chat" style={{ color: "#a78bfa", fontWeight: "bold" }}>Mulai chat pertama kamu →</Link>
            </div>
          ) : chats.map((c: any, i: number) => (
            <Link key={i} href="/chat" style={{ background: "#18181b", padding: 14, borderRadius: 16, textDecoration: "none", color: "white", display: "block" }}>
              <p style={{ fontSize: 13, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>💬 {c.text || c}</p>
              <p style={{ fontSize: 11, color: "#a78bfa", marginTop: 6 }}>Lanjutkan chat →</p>
            </Link>
          ))}
        </div>

        <p style={{ textAlign: "center", color: "#52525b", fontSize: 11, marginTop: 28 }}>TARNA AI • Token berlaku selamanya • Hubungi kami jika ada kendala</p>
      </div>
    </div>
  );
}
