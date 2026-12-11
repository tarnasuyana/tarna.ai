"use client";
import { useState, useEffect } from "react";
import { supabase } from "../../src/lib/supabase";

const ADMIN_PASSWORD = "TarnaAdmin2026!";

export default function AdminDashboard() {
  const [inputPass, setInputPass] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("tarna_admin") === "yes") setIsAdmin(true);
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    loadLogs();
  }, [isAdmin]);

  async function loadLogs() {
    setLoading(true);
    const { data } = await supabase
      .from("visitor_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    setLogs(data || []);
    setLoading(false);
  }

  const checkPass = () => {
    if (inputPass === ADMIN_PASSWORD) {
      setIsAdmin(true);
      sessionStorage.setItem("tarna_admin", "yes");
    } else {
      alert("Password salah!");
    }
  };

  if (!isAdmin) {
    return (
      <div style={{ minHeight: "100vh", background: "black", color: "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 20 }}>
        <h1 style={{ fontSize: 28, fontWeight: "bold" }}>🔒 Dashboard Admin Tarna AI</h1>
        <p style={{ color: "#a1a1aa" }}>Hanya admin yang boleh masuk.</p>
        <input
          type="password"
          value={inputPass}
          onChange={(e) => setInputPass(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") checkPass(); }}
          placeholder="Masukkan password admin..."
          style={{ padding: 14, borderRadius: 12, background: "#27272a", color: "white", border: "none", width: 300 }}
        />
        <button onClick={checkPass} style={{ background: "#7c3aed", color: "white", padding: "12px 24px", borderRadius: 12, border: "none", fontWeight: "bold" }}>Masuk</button>
        <a href="/" style={{ color: "#a78bfa", marginTop: 10 }}>← Kembali ke Tarna AI</a>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "black", color: "white", padding: 20, fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 28, fontWeight: "bold" }}>📊 Dashboard Admin</h1>
        <button onClick={() => { sessionStorage.removeItem("tarna_admin"); setIsAdmin(false); }} style={{ background: "#27272a", color: "white", padding: "10px 16px", borderRadius: 10, border: "none" }}>Logout Admin</button>
      </div>
      <p style={{ color: "#a1a1aa", marginTop: 8 }}>Total kunjungan tercatat: {logs.length}</p>
      <button onClick={loadLogs} style={{ background: "#7c3aed", color: "white", padding: "10px 16px", borderRadius: 10, border: "none", marginTop: 10, marginBottom: 16 }}>{loading ? "Loading..." : "Refresh Data"}</button>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {logs.length === 0 && <p style={{ color: "#a1a1aa" }}>Belum ada pengunjung yang tercatat. Coba login di halaman utama, nanti muncul di sini.</p>}
        {logs.map((l) => (
          <div key={l.id} style={{ background: "#27272a", padding: 14, borderRadius: 12, display: "flex", justifyContent: "space-between" }}>
            <span>{l.email || "Pengunjung tanpa login"}</span>
            <span style={{ color: "#a1a1aa" }}>{l.page} | {new Date(l.created_at).toLocaleString("id-ID")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
