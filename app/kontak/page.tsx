"use client";
import { useState } from "react";

export default function Kontak() {
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [pesan, setPesan] = useState("");
  const [status, setStatus] = useState("");

  async function kirim() {
    setStatus("Mengirim...");
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama, email, pesan }),
    });
    if (res.ok) {
      setStatus("Berhasil terkirim! Cek Gmail kamu.");
      setNama(""); setEmail(""); setPesan("");
    } else {
      setStatus("Gagal, coba lagi.");
    }
  }

  return (
    <div style={{ maxWidth: 500, margin: "40px auto", padding: 20, fontFamily: "sans-serif" }}>
      <h1>Hubungi Kami</h1>
      <p>Kirim pesan ke Tarna AI, langsung masuk ke Gmail.</p>
      <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama kamu" style={{ width: "100%", padding: 12, marginBottom: 10, borderRadius: 8, border: "1px solid #ddd" }} />
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email kamu" style={{ width: "100%", padding: 12, marginBottom: 10, borderRadius: 8, border: "1px solid #ddd" }} />
      <textarea value={pesan} onChange={(e) => setPesan(e.target.value)} placeholder="Pesan kamu..." style={{ width: "100%", padding: 12, minHeight: 120, borderRadius: 8, border: "1px solid #ddd" }} />
      <button onClick={kirim} style={{ width: "100%", padding: 12, borderRadius: 8, background: "#111", color: "#fff", border: "none", marginTop: 10 }}>Kirim Pesan</button>
      <p>{status}</p>
      <a href="/" style={{ fontSize: 14 }}>← Kembali ke Tarna</a>
    </div>
  );
}
