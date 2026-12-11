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

  useEffect(() => {
    const saved = localStorage.getItem("videoPrompt");
    if (saved) {
      setPrompt(saved);
      localStorage.removeItem("videoPrompt");
    }
    const logVisit = async (email: string | null) => {
      await supabase.from("visitor_logs").insert({
        email: email || "pengunjung tanpa login",
        page: "home",
      });
    };
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      logVisit(u?.email || null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const loginGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setMenuOpen(false);
  };

  const handleGenerate = () => {
    if (!user) {
      alert("Login dengan Google dulu ya!");
      return;
    }
    if (chatCount >= 20) {
      alert("Jatah gratis kamu habis (20/20). Besok lagi ya!");
      return;
    }
    if (!prompt) {
      alert("Isi prompt dulu!");
      return;
    }
    setChatCount((c) => c + 1);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert("Ini masih demo sayanggg . tarna ai video belum mulai!");
    }, 2000);
  };

  const menuItems = [
    { label: "🏠 Beranda", href: "/" },
    { label: "💬 Chat TARNA AI", href: "/chat" },
    { label: "📊 Dashboard User", href: "/dashboard" },
    { label: "🐱 Game Kucing 3D", href: "/kucing" },
    { label: "🎮 Game Tetris", href: "/tetris" },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* ===== SIDEBAR PC - seperti VidoGrid ===== */}
      <div className="hidden md:flex flex-col w-64 bg-zinc-950 border-r border-zinc-800 p-4 fixed h-full">
        <h2 className="text-2xl font-black mb-6">TARNA AI</h2>
        <p className="text-xs text-zinc-500 mb-2">CREATE</p>
        <a href="/" className="bg-zinc-900 px-4 py-3 rounded-xl mb-2 font-bold">🎬 Video</a>
        <a href="/chat" className="px-4 py-3 rounded-xl mb-2 hover:bg-zinc-900">💬 Chat</a>
        <p className="text-xs text-zinc-500 mt-4 mb-2">ACCOUNT</p>
        <a href="/dashboard" className="px-4 py-3 rounded-xl mb-2 hover:bg-zinc-900">📊 Dashboard User</a>
        <a href="/kucing" className="px-4 py-3 rounded-xl mb-2 hover:bg-zinc-900">🐱 Kucing 3D</a>
        <a href="/tetris" className="px-4 py-3 rounded-xl mb-2 hover:bg-zinc-900">🎮 Tetris</a>
        <div className="mt-auto bg-zinc-900 p-4 rounded-xl">
          <p className="text-xs text-zinc-400">CREDITS</p>
          <p className="font-bold text-lg">⚡ {20 - chatCount} / 20 Gratis</p>
          {user ? <p className="text-xs mt-1 truncate">{user.email}</p> : <p className="text-xs mt-1">Belum login</p>}
        </div>
      </div>

      {/* ===== KONTEN UTAMA ===== */}
      <div className="flex-1 md:ml-64 p-6">
        <div className="max-w-2xl mx-auto">
          {/* HEADER + GARIS TIGA */}
          <div className="flex justify-between items-center gap-3 mb-4">
            {/* Tombol garis tiga - cuma muncul di HP */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden bg-zinc-800 px-4 py-2 rounded-lg text-xl font-bold">☰</button>
            {/* Tombol garis tiga - di PC juga bisa diklik */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="hidden md:block bg-zinc-800 px-3 py-2 rounded-lg text-lg">☰ Menu</button>

            {user ? (
              <div className="flex gap-2 items-center">
                <span className="text-sm text-gray-300 hidden sm:block">Hi, {user.email} | {chatCount}/20</span>
                <button onClick={logout} className="bg-zinc-800 px-4 py-2 rounded-lg text-sm font-bold">Logout</button>
              </div>
            ) : (
              <button onClick={loginGoogle} className="bg-white text-black px-4 py-2 rounded-lg text-sm font-bold">
                Login dengan Google
              </button>
            )}
          </div>

          {/* MENU DROP DOWN - muncul kalau garis tiga dipencet */}
          {menuOpen && (
            <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-3 mb-4">
              {menuItems.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="block px-4 py-3 rounded-xl hover:bg-zinc-800 font-semibold">
                  {item.label}
                </a>
              ))}
              <p className="text-xs text-zinc-500 px-4 pt-2">Dashboard Admin tidak ada di sini ya, cuma kamu yang tahu alamat /admin</p>
            </div>
          )}

          <h4 className="text-4xl font-bold text-center mb-2">TARNA AI Video Generator dan chat</h4>

          <div className="rounded-[18px] p-[4px] mb-4 bg-gradient-to-r from-red-500 via-yellow-400 via-green-400 via-blue-600 via-purple-600 to-pink-500">
            <div className="bg-[#fffbe6] rounded-[14px] py-3 overflow-hidden whitespace-nowrap">
              <div className="inline-block animate-[jalanTeks_26s_linear_infinite] font-black text-[24px] leading-[1.5]">
                <span className="text-red-600">Maaf, generated video tarna ai yang dibuat otomatis belum bisa dipakai, karena belum ada modal dan masih proses pengembangan aplikasi. Silakan chat Tarna AI saja dulu, ya! 🙏&nbsp;&nbsp;&nbsp;</span>
              </div>
            </div>
          </div>

          <style>{`@keyframes jalanTeks { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }`}</style>

          <a href="/chat" className="block text-center mt-2 mb-6 text-purple-400 font-bold">
            💬 Bingung ide? Tanya TARNA AI buat bikin Storyboard cerita atau tanya apa saja boleh →
          </a>

          <p className="text-center text-gray-400 mb-8">generated video TARNA AI dan chat</p>

          <label className="block mb-2 font-semibold">Prompt Video:</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Contoh: Kucing oren main bola di pantai saat sunset..."
            className="w-full h-28 p-4 rounded-xl bg-zinc-900 border border-zinc-700 outline-none"
          />

          <label className="block mt-6 mb-2 font-semibold">Durasi:</label>
          <div className="flex gap-3">
            <button onClick={() => setDuration("5")} className={`px-6 py-2 rounded-full ${duration === "5" ? "bg-purple-600" : "bg-zinc-800"}`}>5 Detik - 25 Kredit</button>
            <button onClick={() => setDuration("10")} className={`px-6 py-2 rounded-full ${duration === "10" ? "bg-purple-600" : "bg-zinc-800"}`}>10 Detik - 50 Kredit</button>
          </div>

          <button
            onClick={handleGenerate}
            className="w-full mt-8 py-4 bg-purple-600 hover:bg-purple-700 rounded-xl font-bold text-lg"
          >
            {loading ? "Lagi Bikin Video..." : "Generate Video belum mulai"}
          </button>

          <a
            href="/kucing"
            className="block w-full mt-4 py-4 bg-orange-500 hover:bg-orange-400 rounded-xl font-bold text-lg text-center text-white shadow-[0_0_20px_rgba(249,115,22,0.5)]"
          >
            🐱 Main Game Kucing Tarna AI 3D aja dulu
          </a>

          <a
            href="/tetris"
            className="block w-full mt-4 py-4 bg-green-600 hover:bg-green-500 rounded-xl font-bold text-lg text-center"
          >
            🎮 Main Tetris aja dulu 
          </a>

          <div className="mt-8 p-6 bg-zinc-900 rounded-xl text-center text-gray-400">
            Hasil video akan muncul di sini
          </div>
        </div>
      </div>
    </div>
  );
}
