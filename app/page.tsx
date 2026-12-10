"use client";
import { useState, useEffect, useRef } from "react";

// ===== KEMBANG API + TULISAN PELANGI BERJALAN =====
function PemberitahuanAwal() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lebar = canvas.width = window.innerWidth;
    let tinggi = canvas.height = window.innerHeight;
    const ubahUkuran = () => {
      lebar = canvas.width = window.innerWidth;
      tinggi = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", ubahUkuran);

    const warna = ["#ff0000", "#ff8a00", "#ffee00", "#00e676", "#0077b6", "#8338ec", "#ff006e", "#ffffff"];
    let partikel: any[] = [];

    function ledak(x: number, y: number) {
      const warnaPilih = warna[Math.floor(Math.random() * warna.length)];
      for (let i = 0; i < 80; i++) {
        const sudut = (Math.PI * 2 * i) / 80;
        const cepat = 2 + Math.random() * 5;
        partikel.push({
          x, y,
          vx: Math.cos(sudut) * cepat,
          vy: Math.sin(sudut) * cepat,
          hidup: 60 + Math.random() * 30,
          warna: warnaPilih,
          ukuran: 2 + Math.random() * 3,
        });
      }
    }

    const timer = setInterval(() => {
      ledak(Math.random() * lebar, Math.random() * tinggi * 0.5 + 50);
    }, 800);

    let anim: number;
    function gambar() {
      if (!ctx) return;
      ctx.clearRect(0, 0, lebar, tinggi);
      partikel = partikel.filter((p) => p.hidup > 0);
      for (const p of partikel) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.vx *= 0.98;
        p.vy *= 0.98;
        p.hidup--;
        ctx.globalAlpha = p.hidup / 90;
        ctx.fillStyle = p.warna;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.ukuran, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      anim = requestAnimationFrame(gambar);
    }
    gambar();

    return () => {
      clearInterval(timer);
      cancelAnimationFrame(anim);
      window.removeEventListener("resize", ubahUkuran);
    };
  }, []);

  return (
    <>
      <canvas
        ref={ref}
        style={{
          position: "fixed",
          top: 0, left: 0,
          width: "100%", height: "100%",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      <div style={{
        position: "relative",
        zIndex: 2,
        borderRadius: "18px",
        padding: "4px",
        background: "linear-gradient(90deg, #ff0000, #ff8a00, #ffee00, #00e676, #0077b6, #8338ec, #ff006e, #ff0000)",
        backgroundSize: "200% 100%",
        animation: "geserPelangi 4s linear infinite",
        marginBottom: "16px",
        boxShadow: "0 6px 18px rgba(0,0,0,0.18)",
        overflow: "hidden"
      }}>
        <div style={{
          background: "#fffbe6",
          borderRadius: "14px",
          padding: "14px 0",
          overflow: "hidden",
          whiteSpace: "nowrap"
        }}>
          <div style={{
            display: "inline-block",
            animation: "jalanTeks 26s linear infinite",
            fontWeight: "900",
            fontSize: "24px",
            lineHeight: "1.5"
          }}>
            <span style={{ color: "#d90429" }}>Maaf,&nbsp;</span>
            <span style={{ color: "#ff8a00" }}>video&nbsp;</span>
            <span style={{ color: "#b58900" }}>yang&nbsp;</span>
            <span style={{ color: "#00796b" }}>dibuat&nbsp;</span>
            <span style={{ color: "#0057b6" }}>otomatis&nbsp;</span>
            <span style={{ color: "#6a00c9" }}>belum&nbsp;</span>
            <span style={{ color: "#d90429" }}>bisa&nbsp;</span>
            <span style={{ color: "#ff006e" }}>dipakai,&nbsp;</span>
            <span style={{ color: "#ff8a00" }}>karena&nbsp;</span>
            <span style={{ color: "#00796b" }}>belum&nbsp;</span>
            <span style={{ color: "#0057b6" }}>ada&nbsp;</span>
            <span style={{ color: "#6a00c9" }}>modal&nbsp;</span>
            <span style={{ color: "#d90429" }}>dan&nbsp;</span>
            <span style={{ color: "#ff006e" }}>masih&nbsp;</span>
            <span style={{ color: "#ff8a00" }}>proses&nbsp;</span>
            <span style={{ color: "#00796b" }}>pengembangan&nbsp;</span>
            <span style={{ color: "#0057b6" }}>aplikasi.&nbsp;</span>
            <span style={{ color: "#6a00c9" }}>Silakan&nbsp;</span>
            <span style={{ color: "#d90429" }}>chat&nbsp;</span>
            <span style={{ color: "#ff006e" }}>Tarna&nbsp;</span>
            <span style={{ color: "#ff8a00" }}>AI&nbsp;</span>
            <span style={{ color: "#00796b" }}>saja&nbsp;</span>
            <span style={{ color: "#0057b6" }}>dulu,&nbsp;</span>
            <span style={{ color: "#6a00c9" }}>ya!&nbsp;&nbsp;&nbsp;🙏&nbsp;&nbsp;&nbsp;</span>
          </div>
        </div>
        <style>{`
          @keyframes geserPelangi {
            0% { background-position: 0% 50%; }
            100% { background-position: 200% 50%; }
          }
          @keyframes jalanTeks {
            0% { transform: translateX(100%); }
            100% { transform: translateX(-100%); }
          }
        `}</style>
      </div>
    </>
  );
}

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

        <PemberitahuanAwal />
        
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

        {/* TOMBOL TETRIS - SUDAH DIPINDAH KE DALAM KOTAK, BIAR TIDAK ERROR */}
        <div className="text-center mt-6">
          <a href="/tetris" className="inline-block bg-white/10 px-5 py-3 rounded-full text-sm font-bold">
            🎮 Main Tetris
          </a>
        </div>

      </div>
    </div>
  );
}
