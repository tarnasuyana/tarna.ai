"use client";
import { useState, useEffect } from "react";
import { supabase } from "../src/lib/supabase";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [token, setToken] = useState(0);

  const fetchToken = async (email: string) => {
    const { data } = await supabase.from("user_tokens").select("total_token").eq("email", email).single();
    if (data) setToken(data.total_token);
  };

  useEffect(() => {
    const logVisit = async (email: string | null) => {
      await supabase.from("visitor_logs").insert({ email: email || "pengunjung tanpa login", page: "home" });
    };
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u); logVisit(u?.email || null);
      if (u?.email) fetchToken(u.email);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
      if (session?.user?.email) fetchToken(session.user.email);
      else setToken(0);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const loginGoogle = async () => {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
  };
  const logout = async () => { await supabase.auth.signOut(); setUser(null); setMenuOpen(false); setToken(0); };
  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture || null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex overflow-x-hidden w-full max-w-[100vw]">
      {/* SIDEBAR PC - SUDAH DIBERSIHKAN */}
      <div className="hidden md:flex flex-col w-60 bg-zinc-950 border-r border-zinc-800 p-4 fixed h-full z-20 shrink-0">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl font-black shrink-0">✨</div>
          <div className="min-w-0">
            <h2 className="text-xl font-black leading-none truncate">TARNA AI</h2>
            <p className="text-[11px] text-zinc-400">Ide • Jualan • Lagu</p>
          </div>
        </div>
        <p className="text-[11px] tracking-widest text-zinc-500 mb-2">CREATE</p>
        <a href="/" className="bg-zinc-900 px-4 py-3 rounded-xl mb-1 font-bold">🏠 Beranda</a>
        {/* BELI TOKEN PINDAH KE ATAS */}
        <a href="/beli" className="px-4 py-3 rounded-xl mb-1 bg-yellow-500 text-black font-bold hover:bg-yellow-400">💎 Beli Token</a>
        <a href="/chat?mode=ide-tiktok" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">🎬 Ide TikTok</a>
        <a href="/chat?mode=affiliate" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">🛒 Script Affiliate</a>
        <a href="/chat?mode=musik" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">🎵 Lirik + Musik</a>
        <a href="/chat?mode=bebas" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">💬 Chat Bebas</a>

        {/* DROPDOWN VIDEO - KODE LAMA KAMU DISIMPAN DI SINI, TIDAK DIBUANG */}
        <details className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900 cursor-pointer">
          <summary className="font-bold list-none flex justify-between items-center"><span>🎥 Video</span><span className="text-xs">▼</span></summary>
          <div className="mt-2 flex flex-col gap-1 pl-2">
            <a href="/chat" className="px-3 py-2 rounded-lg bg-zinc-800 text-sm font-bold">✨ Video Generator (MAGI-2)</a>
            <p className="text-[11px] text-yellow-400 px-3 py-1">Segera Hadir - Masih Demo, pakai Chat dulu ya!</p>
          </div>
        </details>

        {/* HUBUNGI KAMI - PAKAI GMAIL, BUKAN WA */}
        <a href="mailto:tarnasuyana1@gmail.com?subject=Tanya TARNA AI&body=Halo TARNA AI, saya mau tanya..." className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">📞 Hubungi Kami</a>

        {/* ACCOUNT + DASHBOARD + KUCING + TETRIS SUDAH DIHAPUS */}
        <div className="mt-auto bg-zinc-900 p-3 rounded-xl flex items-center gap-3 overflow-hidden">
          {user ? (
            avatarUrl ? <img src={avatarUrl} className="w-10 h-10 rounded-full border-2 border-purple-500 object-cover shrink-0" /> : <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center font-bold shrink-0">{user.email?.[0]?.toUpperCase()}</div>
          ) : (
            <div className="w-10 h-10 rounded-full bg-zinc-700 flex items-center justify-center shrink-0">👤</div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-zinc-400">🪙 TOKEN: {user ? token : 0}</p>
            {user ? <p className="text-xs truncate">{user.email}</p> : <p className="text-xs">Belum login</p>}
            {user && <button onClick={logout} className="text-xs text-red-400 mt-1">Logout</button>}
          </div>
        </div>
      </div>

      <div className="flex-1 md:ml-60 min-w-0 w-full overflow-x-hidden">
        <div className="flex justify-between items-center px-4 py-4 border-b border-zinc-800 w-full overflow-hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden bg-zinc-800 px-3 py-2 rounded-lg text-xl shrink-0">☰</button>
            <span className="font-bold truncate">TARNA AI</span>
          </div>
          {!user ? (
            <button onClick={loginGoogle} className="bg-white text-black px-4 py-2 rounded-full text-sm font-bold shrink-0">Login dengan Google</button>
          ) : (
            <span className="text-xs font-bold bg-purple-600 px-3 py-1.5 rounded-full shrink-0 md:hidden">🪙 {token} Token</span>
          )}
        </div>

        {/* MENU HP - SUDAH DIBERSIHKAN JUGA */}
        {menuOpen && (
          <div className="md:hidden mx-4 mt-3 bg-zinc-900 border border-zinc-700 rounded-2xl p-3 overflow-hidden">
            {user ? (
              <div className="flex items-center gap-3 px-2 py-2 mb-2 border-b border-zinc-800">
                {avatarUrl ? <img src={avatarUrl} className="w-9 h-9 rounded-full border-2 border-purple-500 object-cover" /> : <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center font-bold">{user.email?.[0]?.toUpperCase()}</div>}
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{user.email}</p>
                  <p className="text-xs text-yellow-400 font-bold">🪙 Token: {token}</p>
                </div>
                <button onClick={logout} className="text-xs text-red-400">Logout</button>
              </div>
            ) : (
              <button onClick={loginGoogle} className="w-full py-3 bg-white text-black rounded-xl font-bold mb-2">Login dengan Google</button>
            )}
            <a href="/" className="block px-4 py-3 rounded-xl bg-zinc-800 font-semibold">🏠 Beranda</a>
            <a href="/beli" className="block px-4 py-3 rounded-xl bg-yellow-500 text-black font-bold">💎 Beli Token</a>
            <a href="/chat?mode=ide-tiktok" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">🎬 Ide Konten TikTok</a>
            <a href="/chat?mode=affiliate" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">🛒 Script Affiliate Shop</a>
            <a href="/chat?mode=musik" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">🎵 Lirik + Prompt Musik</a>
            <a href="/chat?mode=bebas" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">💬 Chat Bebas - Koding & Tanya Apa Aja</a>
            <details className="px-4 py-3 rounded-xl hover:bg-zinc-800">
              <summary className="font-semibold list-none">🎥 Video ▼</summary>
              <a href="/chat" className="block px-4 py-2 mt-2 bg-zinc-800 rounded-lg text-sm font-bold">✨ Video Generator (MAGI-2) - Segera Hadir</a>
            </details>
            <a href="mailto:tarnasuyana1@gmail.com?subject=Tanya TARNA AI&body=Halo TARNA AI, saya mau tanya..." className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">📞 Hubungi Kami</a>
          </div>
        )}

        {user && (
          <div className="mx-4 mt-4 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-3 flex justify-between items-center">
            <p className="font-bold text-sm">🪙 Token Kamu: {token} <span className="font-normal text-xs opacity-80">(1 Chat = 1 Token)</span></p>
            <a href="/beli" className="bg-white text-black px-3 py-1.5 rounded-full text-xs font-bold">Beli Lagi →</a>
          </div>
        )}

        <div className="mx-4 mt-4 rounded-[18px] p-[3px] bg-gradient-to-r from-red-500 via-yellow-400 via-green-400 via-blue-600 via-purple-600 to-pink-500 overflow-hidden max-w-full">
          <div className="bg-[#fffbe6] rounded-[15px] py-2 overflow-hidden whitespace-nowrap w-full">
            <div className="inline-block animate-[jalanTeks_26s_linear_infinite] font-black text-[16px] will-change-transform">
              <span className="text-red-600">🎉 BARU! Bikin Ide TikTok FYP + Script Jualan Shopee + Lirik Lagu dalam 10 detik. Coba 3x GRATIS tanpa login!&nbsp;&nbsp;&nbsp;</span>
            </div>
          </div>
        </div>
        <style>{`@keyframes jalanTeks { 0% { transform: translateX(30%); } 100% { transform: translateX(-100%); } }`}</style>

        <div className="px-4 py-6 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-black leading-tight mb-3">Bikin Ide TikTok,<br/>Script Jualan & Lagu<br/><span className="text-purple-400">dalam 10 Detik.</span></h1>
          <p className="text-zinc-400 text-sm mb-6">Tidak perlu mikir berjam-jam. Ketik niche / produk / tema lagu kamu, TARNA AI langsung kasih hasil siap pakai. 1 Chat = 1 Token. Tamu dapat 3x GRATIS.</p>

          {/* 4 KARTU - SUDAH DITAMBAH CHAT BEBAS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a href="/chat?mode=ide-tiktok" className="bg-zinc-900 border border-zinc-800 hover:border-purple-500 rounded-2xl p-4 block">
              <div className="text-3xl mb-2">🎬</div>
              <p className="font-bold">Ide Konten TikTok</p>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">5 ide FYP + Hook 3 detik + Script 30 detik + Caption + Hashtag</p>
              <p className="text-xs text-purple-400 font-bold mt-3">Coba Sekarang →</p>
            </a>
            <a href="/chat?mode=affiliate" className="bg-zinc-900 border border-zinc-800 hover:border-green-500 rounded-2xl p-4 block">
              <div className="text-3xl mb-2">🛒</div>
              <p className="font-bold">Script Affiliate Shop</p>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">Script jualan Shopee / TikTok Shop yang tidak terasa jualan, langsung closing</p>
              <p className="text-xs text-green-400 font-bold mt-3">Coba Sekarang →</p>
            </a>
            <a href="/chat?mode=musik" className="bg-zinc-900 border border-zinc-800 hover:border-pink-500 rounded-2xl p-4 block">
              <div className="text-3xl mb-2">🎵</div>
              <p className="font-bold">Lirik + Prompt Musik</p>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">Lirik lengkap + Prompt Suno siap paste, tinggal jadiin lagu</p>
              <p className="text-xs text-pink-400 font-bold mt-3">Coba Sekarang →</p>
            </a>
            <a href="/chat?mode=bebas" className="bg-zinc-900 border border-zinc-800 hover:border-blue-500 rounded-2xl p-4 block">
              <div className="text-3xl mb-2">💬</div>
              <p className="font-bold">Chat Bebas</p>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">Tanya apa aja! Koding, PR, curhat, ide bisnis, bikin surat, dll</p>
              <p className="text-xs text-blue-400 font-bold mt-3">Coba Sekarang →</p>
            </a>
          </div>

          <div className="mt-6 bg-zinc-900 rounded-2xl p-4">
            <p className="font-bold mb-3">Cara Pakai (10 Detik):</p>
            <p className="text-sm text-zinc-300">1️⃣ Klik salah satu kartu di atas</p>
            <p className="text-sm text-zinc-300">2️⃣ Ketik contoh: <span className="text-white font-bold">"kucing lucu"</span> / <span className="text-white font-bold">"serum 50rb"</span> / <span className="text-white font-bold">"galau koplo"</span></p>
            <p className="text-sm text-zinc-300">3️⃣ Copy hasilnya, paste ke TikTok / Shopee / Suno. Selesai!</p>
            <a href="/chat" className="block text-center mt-4 py-3 bg-purple-600 hover:bg-purple-700 rounded-full font-bold text-sm">✨ Coba 3x GRATIS Sekarang →</a>
            <p className="text-center text-xs text-zinc-500 mt-2">Tidak perlu login untuk 3x pertama • Login Google dapat 20 Token Gratis</p>
          </div>

          {/* KUCING + TETRIS DI BAWAH SUDAH DIHAPUS, DIGANTI HUBUNGI KAMI */}
          <a href="mailto:tarnasuyana1@gmail.com?subject=Tanya TARNA AI&body=Halo TARNA AI, saya mau tanya..." className="block mt-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl font-bold text-center text-sm">📞 Hubungi Kami - tarnasuyana1@gmail.com</a>
          <p className="text-center text-xs text-zinc-600 mt-4">Video Generator (MAGI-2) ada di menu 🎥 Video di atas, sedang dalam pengembangan.</p>
        </div>
      </div>
    </div>
  );
}
