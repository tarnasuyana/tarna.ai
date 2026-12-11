"use client";
import { useState, useEffect } from "react";
import { supabase } from "../src/lib/supabase";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState("5");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [chatCount, setChatCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ratio, setRatio] = useState("9:16");
  const [resolution, setResolution] = useState("720");

  useEffect(() => {
    const saved = localStorage.getItem("videoPrompt");
    if (saved) { setPrompt(saved); localStorage.removeItem("videoPrompt"); }
    const logVisit = async (email: string | null) => {
      await supabase.from("visitor_logs").insert({ email: email || "pengunjung tanpa login", page: "home" });
    };
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u); logVisit(u?.email || null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => { setUser(session?.user ?? null); });
    return () => listener.subscription.unsubscribe();
  }, []);

  const loginGoogle = async () => {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
  };
  const logout = async () => { await supabase.auth.signOut(); setUser(null); setMenuOpen(false); };

  const handleGenerate = () => {
    if (!user) { alert("Login dengan Google dulu ya!"); return; }
    if (chatCount >= 20) { alert("Jatah gratis kamu habis (20/20). Besok lagi ya!"); return; }
    if (!prompt) { alert("Isi prompt dulu!"); return; }
    setChatCount((c) => c + 1); setLoading(true);
    setTimeout(() => { setLoading(false); alert("Ini masih demo. Pilihan kamu: " + ratio + " - " + resolution + "p"); }, 2000);
  };

  const getAspectClass = () => {
    if (ratio === "9:16") return "aspect-[9/16] max-h-[440px] w-full sm:w-[250px] mx-auto";
    if (ratio === "1:1") return "aspect-square max-h-[440px] w-full sm:w-[360px] mx-auto";
    return "aspect-[16/9] w-full";
  };
  const getPixelLabel = () => {
    if (resolution === "480") return ratio === "9:16" ? "480 x 854" : ratio === "1:1" ? "480 x 480" : "854 x 480";
    if (resolution === "1080") return ratio === "9:16" ? "1080 x 1920" : ratio === "1:1" ? "1080 x 1080" : "1920 x 1080";
    return ratio === "9:16" ? "720 x 1280" : ratio === "1:1" ? "720 x 720" : "1280 x 720";
  };

  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture || null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex overflow-x-hidden w-full max-w-[100vw]">
      {/* SIDEBAR KIRI - SATU-SATUNYA TEMPAT AKUN GOOGLE */}
      <div className="hidden md:flex flex-col w-60 bg-zinc-950 border-r border-zinc-800 p-4 fixed h-full z-20 shrink-0">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl font-black shrink-0">✨</div>
          <div className="min-w-0">
            <h2 className="text-xl font-black leading-none truncate">TARNA AI</h2>
            <p className="text-[11px] text-zinc-400">Video Generator</p>
          </div>
        </div>
        <p className="text-[11px] tracking-widest text-zinc-500 mb-2">CREATE</p>
        <a href="/" className="bg-zinc-900 px-4 py-3 rounded-xl mb-1 font-bold">🎬 Video</a>
        <a href="/chat" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">💬 Chat</a>
        <p className="text-[11px] tracking-widest text-zinc-500 mt-5 mb-2">ACCOUNT</p>
        <a href="/dashboard" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">📊 Dashboard User</a>
        <a href="/kucing" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">🐱 Kucing 3D</a>
        <a href="/tetris" className="px-4 py-3 rounded-xl mb-1 hover:bg-zinc-900">🎮 Tetris</a>
        {/* AKUN GOOGLE CUMA DI SINI, DI KIRI SAJA */}
        <div className="mt-auto bg-zinc-900 p-3 rounded-xl flex items-center gap-3 overflow-hidden">
          {user ? (
            avatarUrl ? (
              <img src={avatarUrl} className="w-10 h-10 rounded-full border-2 border-purple-500 object-cover shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center font-bold shrink-0">{user.email?.[0]?.toUpperCase()}</div>
            )
          ) : (
            <div className="w-10 h-10 rounded-full bg-zinc-700 flex items-center justify-center shrink-0">👤</div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-zinc-400">CREDITS ⚡ {20 - chatCount} / 20</p>
            {user ? <p className="text-xs truncate">{user.email}</p> : <p className="text-xs">Belum login</p>}
            {user && <button onClick={logout} className="text-xs text-red-400 mt-1">Logout</button>}
          </div>
        </div>
      </div>

      <div className="flex-1 md:ml-60 min-w-0 w-full overflow-x-hidden">
        {/* HEADER - SUDAH TIDAK ADA AVATAR LAGI DI KANAN, CUMA TOMBOL LOGIN / LOGOUT */}
        <div className="flex justify-between items-center px-4 py-4 border-b border-zinc-800 w-full overflow-hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden bg-zinc-800 px-3 py-2 rounded-lg text-xl shrink-0">☰</button>
            <span className="font-bold truncate">Generate video</span>
          </div>
          {!user ? (
            <button onClick={loginGoogle} className="bg-white text-black px-4 py-2 rounded-full text-sm font-bold shrink-0">Login dengan Google</button>
          ) : (
            <span className="text-xs text-zinc-400 shrink-0 md:hidden">{chatCount}/20</span>
          )}
        </div>

        {menuOpen && (
          <div className="md:hidden mx-4 mt-3 bg-zinc-900 border border-zinc-700 rounded-2xl p-3 overflow-hidden">
            {/* DI HP, AKUN JUGA CUMA 1 DI ATAS MENU */}
            {user ? (
              <div className="flex items-center gap-3 px-2 py-2 mb-2 border-b border-zinc-800">
                {avatarUrl ? <img src={avatarUrl} className="w-9 h-9 rounded-full border-2 border-purple-500 object-cover" /> : <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center font-bold">{user.email?.[0]?.toUpperCase()}</div>}
                <p className="text-sm truncate flex-1">{user.email}</p>
                <button onClick={logout} className="text-xs text-red-400">Logout</button>
              </div>
            ) : (
              <button onClick={loginGoogle} className="w-full py-3 bg-white text-black rounded-xl font-bold mb-2">Login dengan Google</button>
            )}
            <a href="/" className="block px-4 py-3 rounded-xl bg-zinc-800 font-semibold">🏠 Beranda</a>
            <a href="/chat" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">💬 Chat TARNA AI</a>
            <a href="/dashboard" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">📊 Dashboard User</a>
            <a href="/kucing" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">🐱 Game Kucing 3D</a>
            <a href="/tetris" className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">🎮 Game Tetris</a>
          </div>
        )}

        {/* TULISAN BERJALAN - SUDAH DIPERBAIKI BIAR TIDAK BISA DIGESER */}
        <div className="mx-4 mt-4 rounded-[18px] p-[3px] bg-gradient-to-r from-red-500 via-yellow-400 via-green-400 via-blue-600 via-purple-600 to-pink-500 overflow-hidden max-w-full">
          <div className="bg-[#fffbe6] rounded-[15px] py-2 overflow-hidden whitespace-nowrap w-full">
            <div className="inline-block animate-[jalanTeks_26s_linear_infinite] font-black text-[16px] will-change-transform">
              <span className="text-red-600">Maaf, generated video tarna ai belum bisa dipakai, karena belum ada modal dan masih proses pengembangan. Silakan chat Tarna AI saja dulu, ya! 🙏&nbsp;&nbsp;&nbsp;</span>
            </div>
          </div>
        </div>
        <style>{`@keyframes jalanTeks { 0% { transform: translateX(30%); } 100% { transform: translateX(-100%); } }`}</style>

        <div className="flex flex-col lg:flex-row gap-5 px-4 py-5 w-full max-w-full overflow-hidden">
          <div className="w-full lg:w-[360px] shrink-0 min-w-0">
            <h1 className="text-3xl font-black leading-tight mb-2">TARNA AI<br/>Video Generator</h1>
            <p className="text-zinc-400 text-sm mb-6">Tulis ide video kamu, TARNA AI bantu buatkan videonya.</p>
            <label className="block mb-2 font-semibold text-sm">Prompt Video:</label>
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Contoh: Kucing oren main bola di pantai saat sunset..." className="w-full h-28 p-4 rounded-2xl bg-zinc-900 border border-zinc-700 outline-none resize-none" />

            <label className="block mt-5 mb-2 font-semibold text-sm">📐 Rasio / Aspect Ratio:</label>
            <div className="flex gap-2">
              <button onClick={() => setRatio("9:16")} className={`flex-1 py-3 rounded-xl text-sm font-bold border ${ratio === "9:16" ? "bg-purple-600 border-purple-500" : "bg-zinc-800 border-zinc-700"}`}>▮ 9:16<br/><span className="text-[11px] font-normal text-zinc-300">TikTok / Reels</span></button>
              <button onClick={() => setRatio("16:9")} className={`flex-1 py-3 rounded-xl text-sm font-bold border ${ratio === "16:9" ? "bg-purple-600 border-purple-500" : "bg-zinc-800 border-zinc-700"}`}>▬ 16:9<br/><span className="text-[11px] font-normal text-zinc-300">YouTube</span></button>
              <button onClick={() => setRatio("1:1")} className={`flex-1 py-3 rounded-xl text-sm font-bold border ${ratio === "1:1" ? "bg-purple-600 border-purple-500" : "bg-zinc-800 border-zinc-700"}`}>▣ 1:1<br/><span className="text-[11px] font-normal text-zinc-300">Feed / Post</span></button>
            </div>

            <label className="block mt-4 mb-2 font-semibold text-sm">🎞 Resolusi / Kualitas:</label>
            <div className="flex gap-2">
              <button onClick={() => setResolution("480")} className={`flex-1 py-2.5 rounded-full text-sm font-bold ${resolution === "480" ? "bg-purple-600" : "bg-zinc-800"}`}>480p</button>
              <button onClick={() => setResolution("720")} className={`flex-1 py-2.5 rounded-full text-sm font-bold ${resolution === "720" ? "bg-purple-600" : "bg-zinc-800"}`}>720p HD</button>
              <button onClick={() => setResolution("1080")} className={`flex-1 py-2.5 rounded-full text-sm font-bold ${resolution === "1080" ? "bg-purple-600" : "bg-zinc-800"}`}>1080p Full HD</button>
            </div>
            <p className="text-xs text-zinc-500 mt-2">Ukuran: {getPixelLabel()} px • {ratio} • {resolution}p</p>

            <label className="block mt-4 mb-2 font-semibold text-sm">⏱ Durasi:</label>
            <div className="flex gap-2">
              <button onClick={() => setDuration("5")} className={`flex-1 py-2.5 rounded-full text-sm font-bold ${duration === "5" ? "bg-purple-600" : "bg-zinc-800"}`}>5 Detik - 25 Kredit</button>
              <button onClick={() => setDuration("10")} className={`flex-1 py-2.5 rounded-full text-sm font-bold ${duration === "10" ? "bg-purple-600" : "bg-zinc-800"}`}>10 Detik - 50 Kredit</button>
            </div>

            <button onClick={handleGenerate} className="w-full mt-5 py-4 bg-purple-600 hover:bg-purple-700 rounded-full font-bold">{loading ? "Lagi Bikin Video..." : "✨ Generate Video belum mulai"}</button>
            <a href="/chat" className="block text-center mt-4 text-purple-400 font-bold text-sm">💬 Bingung ide? Tanya TARNA AI →</a>
            <div className="grid grid-cols-2 gap-3 mt-5">
              <a href="/kucing" className="py-3 bg-orange-500 rounded-xl font-bold text-center text-sm">🐱 Kucing 3D</a>
              <a href="/tetris" className="py-3 bg-green-600 rounded-xl font-bold text-center text-sm">🎮 Tetris</a>
            </div>
          </div>

          {/* PIGURA - SUDAH DIKECILKAN, TIDAK TERLALU BESAR LAGI */}
          <div className="flex-1 min-w-0 w-full">
            <div className="relative rounded-[20px] p-[4px] bg-gradient-to-br from-zinc-700 via-zinc-900 to-zinc-700 shadow-[0_10px_30px_rgba(0,0,0,0.6)] max-w-[520px] mx-auto lg:mx-0">
              <div className={`relative rounded-[16px] overflow-hidden bg-zinc-900 flex items-center justify-center ${getAspectClass()}`}>
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-2 border border-white/20 rounded-[12px]"></div>
                  <div className="absolute inset-4 border border-dashed border-white/10 rounded-[10px]"></div>
                  <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/10"></div>
                  <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/10"></div>
                  <div className="absolute top-1/3 left-0 right-0 h-px bg-white/10"></div>
                  <div className="absolute top-2/3 left-0 right-0 h-px bg-white/10"></div>
                </div>
                <div className="text-center px-4 relative z-10">
                  <div className="text-5xl mb-2">🎬</div>
                  <p className="font-bold">Preview Video Kamu</p>
                  <p className="text-zinc-400 text-xs mt-1">{ratio} • {resolution}p • {getPixelLabel()} px</p>
                  {prompt && <p className="mt-3 bg-black/60 px-3 py-1.5 rounded-full text-[11px] inline-block max-w-full truncate">“{prompt.slice(0, 50)}...”</p>}
                  {loading && <p className="mt-2 text-purple-400 font-bold animate-pulse text-sm">Lagi Bikin Video...</p>}
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center z-10">
                  <span className="bg-black/70 px-2 py-1 rounded-full text-[11px]">⏱ {duration} Detik</span>
                  <span className="bg-black/70 px-2 py-1 rounded-full text-[11px]">{ratio} • {resolution}p</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-3 max-w-[520px] mx-auto lg:mx-0">
              <button className="flex-1 py-2.5 bg-zinc-900 rounded-full text-xs font-bold">🔄 Buat Lagi</button>
              <button className="flex-1 py-2.5 bg-zinc-900 rounded-full text-xs font-bold">⬇ Download</button>
              <button className="flex-1 py-2.5 bg-white text-black rounded-full text-xs font-bold">↗ Bagikan</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
