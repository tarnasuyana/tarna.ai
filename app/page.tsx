"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState("5");
  const [loading, setLoading] = useState(false);

  // Ini buat nangkep prompt dari halaman Chat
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
        
        {/* INI TOMBOL CHAT-NYA, DI SINI LETAKNYA */}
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
      </div>
    </div>
  );
}
