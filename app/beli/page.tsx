"use client";
import { useState, useEffect } from "react";
import { supabase } from "../../src/lib/supabase";

const MONETAG_LINK = "https://uplcm.com/4/12476898";

export default function BeliToken() {
  const [user, setUser] = useState<any>(null);
  const [saldo, setSaldo] = useState<number>(0);
  const [selected, setSelected] = useState("500");
  const [menuOpen, setMenuOpen] = useState(false);
  const [buktiFile, setBuktiFile] = useState<File | null>(null);
  const [buktiPreview, setBuktiPreview] = useState<string | null>(null);
  const [sudahKirim, setSudahKirim] = useState(false);
  const [tersalin, setTersalin] = useState(false);
  const [loadingKirim, setLoadingKirim] = useState(false);

  const NO_SEABANK = "901229883060";
  const NAMA_SEABANK = "TARNA SUYANA";

  useEffect(() => {
    const cekUser = async () => {
      const { data } = await supabase.auth.getSession();
      const u = data.session?.user ?? null;
      setUser(u);
      if (!u) return;
      const { data: tokenData } = await supabase.from("user_tokens").select("total_token").eq("email", u.email).single();
      if (!tokenData) {
        await supabase.from("user_tokens").insert({ email: u.email, total_token: 20 });
        setSaldo(20);
      } else {
        setSaldo(tokenData.total_token);
      }
    };
    cekUser();
  }, []);

  const loginGoogle = async () => {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + "/beli" } });
  };

  const salinNomor = async () => {
    await navigator.clipboard.writeText(NO_SEABANK);
    setTersalin(true);
    setTimeout(() => setTersalin(false), 2000);
  };

  const paket = [
    { id: "100", nama: "HEMAT", token: 100, harga: 15000, hargaText: "Rp 15.000", perToken: "Rp 150 / Token", chat: "100x Chat", video: "4x Video 5 detik / 2x Video 10 detik", video30: "Tidak cukup untuk 30 detik", warna: "border-zinc-700", badge: "" },
    { id: "500", nama: "POPULER 🔥", token: 500, harga: 60000, hargaText: "Rp 60.000", perToken: "Rp 120 / Token - Hemat 20%", chat: "500x Chat", video: "20x Video 5 detik / 10x Video 10 detik", video30: "3x Video 30 detik", warna: "border-purple-500 bg-purple-600/10", badge: "PALING LARIS" },
    { id: "1000", nama: "SULTAN 👑", token: 1000, harga: 100000, hargaText: "Rp 100.000", perToken: "Rp 100 / Token - Hemat 33%", chat: "1000x Chat", video: "40x Video 5 detik / 20x Video 10 detik", video30: "6x Video 30 detik", warna: "border-yellow-500", badge: "PALING HEMAT" },
  ];
  const pilih = paket.find((p) => p.id === selected)!;

  const handleBukti = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setBuktiFile(file); setBuktiPreview(URL.createObjectURL(file)); }
  };

  const kirimBukti = async () => {
    if (!user) { alert("Login dengan Google dulu ya!"); return; }
    if (!buktiFile) { alert("Upload dulu bukti transfer-nya!"); return; }
    setLoadingKirim(true);
    try {
      const fileName = `${Date.now()}-${user.email}-${pilih.token}.jpg`;
      const { error: uploadError } = await supabase.storage.from("bukti-transfer").upload(fileName, buktiFile);
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from("bukti-transfer").getPublicUrl(fileName);
      const { error: insertError } = await supabase.from("payment_proofs").insert({
        email: user.email,
        user_id: user.id,
        paket_token: pilih.token,
        harga: pilih.harga,
        harga_text: pilih.hargaText,
        bukti_url: urlData.publicUrl,
        status: "menunggu",
      });
      if (insertError) throw insertError;
      try {
        await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nama: `PEMBAYARAN BARU - ${user.email}`,
            email: user.email,
            pesan: `Ada bukti transfer baru!\n\nEmail Pembeli: ${user.email}\nPaket: ${pilih.token} Token - ${pilih.hargaText}\nHarga: ${pilih.harga}\nBukti Foto: ${urlData.publicUrl}\n\nCek di Supabase > payment_proofs untuk verifikasi.`,
          }),
        });
      } catch (e) {
        console.log("Notif email gagal, tapi bukti sudah tersimpan", e);
      }
      setSudahKirim(true);
      alert("✅ Bukti terkirim! Admin akan cek max 1x24 jam.");
    } catch (err: any) {
      alert("Gagal kirim: " + err.message);
    }
    setLoadingKirim(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex overflow-x-hidden w-full max-w-[100vw]">
      <div className="hidden md:flex flex-col w-60 bg-zinc-950 border-r border-zinc-800 p-4 fixed h-full z-20 shrink-0">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl font-black shrink-0">✨</div>
          <div><h2 className="text-xl font-black leading-none">TARNA AI</h2><p className="text-[11px] text-zinc-400">Video Generator</p></div>
        </div>
        <a href="/" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">🎬 Video</a>
        <a href="/chat" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">💬 Chat</a>
        <a href="/beli" className="bg-zinc-900 px-4 py-3 rounded-xl mb-1 font-bold">💎 Beli Token</a>
        <a href="/dashboard" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">📊 Dashboard User</a>
        <a href="/kucing" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">🐱 Kucing 3D</a>
        <a href="/tetris" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">🎮 Tetris</a>
        <a href="/kontak" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">📩 Hubungi Kami</a>
        <div className="mt-auto bg-zinc-900 p-3 rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center font-bold shrink-0">{user ? user.email?.[0]?.toUpperCase() : "👤"}</div>
          <div className="min-w-0"><p className="text-xs truncate">{user ? user.email : "Belum login"}</p><p className="text-xs text-purple-400 font-bold">Saldo: {saldo} Token</p></div>
        </div>
      </div>
      <div className="flex-1 md:ml-60 min-w-0 w-full overflow-x-hidden">
        <div className="flex justify-between items-center px-4 py-4 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden bg-zinc-800 px-3 py-2 rounded-lg text-xl">☰</button>
            <span className="font-bold">💎 Beli Token</span>
          </div>
          {!user ? <button onClick={loginGoogle} className="bg-white text-black px-4 py-2 rounded-full text-sm font-bold">Login dengan Google</button> : <span className="text-xs font-bold bg-purple-600 px-3 py-1.5 rounded-full md:hidden">🪙 {saldo} Token</span>}
        </div>

        {menuOpen && (
          <div className="md:hidden mx-4 mt-3 bg-zinc-900 border border-zinc-700 rounded-2xl p-3 overflow-hidden">
            {user ? (
              <div className="flex items-center gap-3 px-2 py-2 mb-2 border-b border-zinc-800">
                <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center font-bold">{user.email?.[0]?.toUpperCase()}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{user.email}</p>
                  <p className="text-xs text-yellow-400 font-bold">🪙 Saldo: {saldo} Token</p>
                </div>
              </div>
            ) : (
              <button onClick={loginGoogle} className="w-full py-3 bg-white text-black rounded-xl font-bold mb-2">Login dengan Google</button>
            )}
            <a href="/" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">🏠 Beranda</a>
            <a href="/chat" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">💬 Chat TARNA AI</a>
            <a href="/beli" className="block px-4 py-3 rounded-xl bg-zinc-800 font-semibold">💎 Beli Token</a>
            <a href="/dashboard" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">📊 Dashboard User</a>
            <a href="/kucing" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">🐱 Game Kucing 3D</a>
            <a href="/tetris" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">🎮 Game Tetris</a>
            <a href="/kontak" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">📩 Hubungi Kami / Kontak</a>
          </div>
        )}

        <div className="px-4 py-6 max-w-[900px] mx-auto w-full">
          <h1 className="text-3xl font-black text-center">Beli Token TARNA AI</h1>
          <p className="text-center text-zinc-400 text-sm mt-2">1 Token = 1x Chat • 1 Video 5 detik = 25 Token • 10 detik = 50 Token • 15 detik = 75 Token • 30 detik = 150 Token</p>
          {user && <p className="text-center mt-3 bg-green-600/20 border border-green-500 rounded-full py-2 px-4 text-sm font-bold text-green-400">🎁 Saldo kamu: {saldo} Token {saldo === 20 ? "(20 Token Gratis untuk user baru!)" : ""}</p>}
          {!user && <p className="text-center mt-3 bg-purple-600/20 border border-purple-500 rounded-full py-2 px-4 text-sm font-bold text-purple-300">🎁 Login dengan Google dapat 20 Token Gratis untuk Chat!</p>}
          <div className="grid md:grid-cols-3 gap-4 mt-6">
            {paket.map((p) => (
              <button key={p.id} onClick={() => setSelected(p.id)} className={`text-left rounded-3xl border-2 p-5 relative ${p.warna} ${selected === p.id ? "ring-2 ring-purple-500" : ""}`}>
                {p.badge && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-600 px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap">{p.badge}</span>}
                <p className="text-xs font-bold text-zinc-400">{p.nama}</p>
                <p className="text-4xl font-black mt-1">{p.token} <span className="text-lg">Token</span></p>
                <p className="text-2xl font-black text-purple-400 mt-2">{p.hargaText}</p>
                <p className="text-[11px] text-zinc-400">{p.perToken}</p>
                <div className="border-t border-zinc-800 mt-4 pt-3 space-y-1.5 text-sm"><p>💬 {p.chat}</p><p>🎬 {p.video}</p><p>🔥 {p.video30}</p></div>
                <p className={`mt-4 py-2.5 rounded-full text-center text-sm font-bold ${selected === p.id ? "bg-purple-600" : "bg-zinc-800"}`}>{selected === p.id ? "✓ Dipilih" : "Pilih Paket Ini"}</p>
              </button>
            ))}
          </div>

          {/* === TOMBOL MONETAG DI HALAMAN BELI - DUKUNG GRATIS === */}
          <div className="mt-6 bg-yellow-300 rounded-3xl p-5 text-center">
            <p className="text-black font-black text-base">Belum ada uang? Tetap bisa dukung TARNA AI 🙏</p>
            <p className="text-yellow-900 text-sm mt-1">Nonton iklan sebentar aja, biar TARNA AI tetap gratis & jalan terus.</p>
            <a href={MONETAG_LINK} target="_blank" rel="noopener noreferrer" className="block mt-4 bg-black text-yellow-300 py-3.5 rounded-full font-black text-sm">
              🎬 Nonton Iklan Sebentar - Dukung TARNA AI Gratis
            </a>
            <p className="text-yellow-900 text-[11px] mt-2">Habis nonton, balik lagi ke sini kalau mau beli token.</p>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 mt-6">
            <h2 className="font-black text-lg">Cara Bayar - {pilih.token} Token = {pilih.hargaText}</h2>
            <p className="text-xs text-yellow-400 mt-1">Payment gateway dalam pengembangan, jadi pakai transfer nomor rekening saja.</p>
            <div className="grid md:grid-cols-2 gap-5 mt-4">
              <div>
                <p className="text-sm font-bold mb-2">1. Transfer Manual ke SeaBank:</p>
                <div className="bg-white text-black rounded-2xl p-4">
                  <p className="text-xs text-zinc-500 text-center">TRANSFER KE REKENING INI</p>
                  <p className="font-black text-center mt-2 text-lg">SeaBank</p>
                  <p className="text-center text-sm">a.n. {NAMA_SEABANK}</p>
                  <div className="flex items-center justify-center gap-2 mt-3 bg-zinc-100 rounded-xl py-3 px-3">
                    <span className="text-xl font-black tracking-wider">{NO_SEABANK}</span>
                    <button onClick={salinNomor} className="bg-purple-600 text-white px-3 py-1.5 rounded-full text-xs font-bold shrink-0">{tersalin ? "✓ Tersalin!" : "Salin"}</button>
                  </div>
                  <p className="text-center text-sm font-bold text-purple-700 mt-3">Nominal: {pilih.hargaText}</p>
                  <p className="text-center text-[11px] text-zinc-500 mt-1">Berita: Beli {pilih.token} Token - {user ? user.email : "email kamu"}</p>
                </div>
                <p className="text-xs text-zinc-400 mt-2">2. Screenshot bukti transfer-nya, upload di kanan.</p>
                <a href="/kontak" className="block text-center w-full mt-3 py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-full text-sm font-bold">
                  📩 Bingung Bayar? Hubungi Kami
                </a>
              </div>
              <div>
                <p className="text-sm font-bold mb-2">3. Upload Bukti Transfer:</p>
                <label className="block border-2 border-dashed border-zinc-700 rounded-2xl h-48 flex flex-col items-center justify-center cursor-pointer overflow-hidden bg-zinc-950">
                  {buktiPreview ? <img src={buktiPreview} className="w-full h-full object-cover" /> : <><span className="text-4xl">＋</span><span className="text-sm font-bold mt-1">Upload Bukti Transfer</span><span className="text-xs text-zinc-400">Klik untuk pilih foto</span></>}
                  <input type="file" accept="image/*" className="hidden" onChange={handleBukti} />
                </label>
                {buktiPreview && <button onClick={() => { setBuktiFile(null); setBuktiPreview(null); }} className="text-xs text-red-400 mt-1">Hapus foto, ganti lain</button>}
                <p className="text-xs text-zinc-400 mt-3">Akun: <b className="text-white">{user ? user.email : "Belum login"}</b></p>
                <p className="text-xs text-zinc-400">Paket: <b className="text-white">{pilih.token} Token - {pilih.hargaText}</b></p>
                <button onClick={kirimBukti} className="w-full mt-4 py-3.5 bg-purple-600 hover:bg-purple-700 rounded-full font-bold">{loadingKirim ? "Lagi Mengirim..." : "📩 Saya Sudah Transfer, Kirim Bukti"}</button>
                {sudahKirim && <div className="mt-3 bg-green-600/20 border border-green-500 rounded-2xl p-3 text-sm"><p className="font-bold text-green-400">✅ Bukti terkirim ke Admin!</p><p className="text-zinc-300 mt-1">Admin akan cek max 1x24 jam. Cek di Dashboard User.</p></div>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
