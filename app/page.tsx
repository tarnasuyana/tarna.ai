"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState("5");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("videoPrompt");
    if (saved) {
      setPrompt(saved);
      localStorage.removeItem("videoPrompt");
    }
  }, []);

  const handleGenerate = () => {
    if (!prompt) {
      alert("Isi prompt dulu!");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      alert("Ini masih demo UI. Nanti kita sambungkan ke API MAGI-2!");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-2xl mx-auto">
        <h4 className="text-4xl font-bold text-center mb-2">TARNA AI Video Generator</h4>

        {/* TULISAN BERJALAN - VERSI RINGAN, TANPA KEMBANG API */}
        <div className="rounded-[18px] p-[4px] mb-4 bg-gradient-to-r from-red-500 via-yellow-400 via-green-400 via-blue-600 via-purple-600 to-pink-500">
          <div className="bg-[#fffbe6] rounded-[14px] py-3 overflow-hidden whitespace-nowrap">
            <div className="inline-block animate-[jalanTeks_26s_linear_infinite] font-black text-[24px] leading-[1.5]">
              <span className="text-red-600">Maaf, video yang dibuat otomatis belum bisa dipakai, karena belum ada modal dan masih proses pengembangan aplikasi. Silakan chat Tarna AI saja dulu, ya! 🙏&nbsp;&nbsp;&nbsp;</span>
            </div>
          </div>
        </div>

        <style>{`@keyframes jalanTeks { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }`}</style>

        <a href="/chat" className="block text-center mt-2 mb-6 text-purple-400 font-bold">
          💬 Bingung ide? Tanya TARNA AI buat bikin Storyboard →
        </a>

        <p className="text-center text-gray-400 mb-8">Buat video TARNA AI dari teks - MAGI-2 / Seedance</p>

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
          {loading ? "Lagi Bikin Video..." : "Generate Video"}
        </button>

        <div className="mt-8 p-6 bg-zinc-900 rounded-xl text-center text-gray-400">
          Hasil video akan muncul di sini
        </div>

        <div className="text-center mt-6">
          <a href="/tetris" className="inline-block bg-white/10 px-5 py-3 rounded-full text-sm font-bold">
            🎮 Main Tetris
          </a>
        </div>

      </div>
    </div>
  );
}
