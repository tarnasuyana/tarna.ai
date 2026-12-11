"use client";
import { useState, useEffect } from "react";
import { supabase } from "../src/lib/supabase";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState("5");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [chatCount, setChatCount] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("videoPrompt");
    if (saved) {
      setPrompt(saved);
      localStorage.removeItem("videoPrompt");
    }

    // --- INI YANG BARU: CATAT EMAIL PENGUNJUNG ---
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

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-2xl mx-auto">
        {/* LOGIN HEADER */}
        <div className="flex justify-end items-center gap-3 mb-4">
          {user ? (
            <>
              <span className="text-sm text-gray-300">Hi, {user.email} | {chatCount}/20</span>
              <button onClick={logout} className="bg-zinc-800 px-4 py-2 rounded-lg text-sm font-bold">Logout</button>
            </>
          ) : (
            <button onClick={loginGoogle} className="bg-white text-black px-4 py-2 rounded-lg text-sm font-bold">
              Login dengan Google
            </button>
          )}
        </div>

        <h4 className="text-4xl font-bold text-center mb-2">TARNA AI Video Generator dan chat</h4>

        {/* TULISAN BERJALAN - VERSI RINGAN, TANPA KEMBANG API */}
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

        {/* TOMBOL KUCING 3D - DIPERBAIKI, SEKARANG KE /kucing3d, BUKAN /kucing LAGI */}
        <a
          href="/kucing"
          className="block w-full mt-4 py-4 bg-orange-500 hover:bg-orange-400 rounded-xl font-bold text-lg text-center text-white shadow-[0_0_20px_rgba(249,115,22,0.5)]"
        >
          🐱 Main Game Kucing Tarna AI 3D aja dulu
        </a>

        {/* TOMBOL TETRIS - SUDAH DIPINDAH KE BAWAH GENERATE VIDEO, UKURAN SAMA, WARNA HIJAU */}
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
  );
}
