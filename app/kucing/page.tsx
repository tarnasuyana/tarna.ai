"use client";
import { useEffect, useRef, useState } from "react";

export default function KucingGame() {
  const canvasRef = useRef<any>(null);
  const audioRef = useRef<any>(null);
  const [skor, setSkor] = useState(0);
  const [nyawa, setNyawa] = useState(3);
  const [level, setLevel] = useState(1);
  const [mulai, setMulai] = useState(false);
  const [menang, setMenang] = useState(false);
  const [pesan, setPesan] = useState("Pencet MULAI MAIN! Musuh dari kanan, tembak ke kanan!");

  const S = useRef({
    mulai: false, skor: 0, nyawa: 3, level: 1,
    kucingX: 60, kucingY: 0, lompat: 0,
    peluru: [] as any[], granat: [] as any[], musuh: [] as any[],
    bosHp: 10, frame: 0, kiri: false, kanan: false
  });

  const dapatAudio = () => {
    if (!audioRef.current) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0.25;
      master.connect(ctx.destination);
      audioRef.current = { ctx, master };
    }
    if (audioRef.current.ctx.state === "suspended") {
      audioRef.current.ctx.resume();
    }
    return audioRef.current;
  };

  const bunyi = (tipe: string) => {
    try {
      const { ctx, master } = dapatAudio();
      const sekarang = ctx.currentTime;
      const main = (freqAwal: number, freqAkhir: number, durasi: number, jenis: OscillatorType, volume: number) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(master);
        o.type = jenis;
        o.frequency.setValueAtTime(freqAwal, sekarang);
        o.frequency.exponentialRampToValueAtTime(Math.max(1, freqAkhir), sekarang + durasi);
        g.gain.setValueAtTime(0.0001, sekarang);
        g.gain.exponentialRampToValueAtTime(volume, sekarang + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, sekarang + durasi);
        o.start(sekarang);
        o.stop(sekarang + durasi + 0.05);
      };
      if (tipe === "tembak") main(900, 300, 0.12, "square", 0.3);
      if (tipe === "kena") main(400, 150, 0.18, "sawtooth", 0.3);
      if (tipe === "boom") main(120, 40, 0.45, "sine", 0.6);
      if (tipe === "loncat") main(400, 900, 0.18, "sine", 0.3);
      if (tipe === "kalah") main(250, 70, 0.5, "sawtooth", 0.3);
      if (tipe === "menang") {
        [523, 659, 784, 1046].forEach((f, i) => {
          const t = sekarang + i * 0.14;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g);
          g.connect(master);
          o.type = "sine";
          o.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.35, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
          o.start(t);
          o.stop(t + 0.35);
        });
      }
    } catch (e) {}
  };

  const mulaiMain = () => {
    S.current.mulai = true;
    S.current.skor = 0;
    S.current.nyawa = 3;
    S.current.level = 1;
    S.current.kucingX = 60;
    S.current.peluru = [];
    S.current.musuh = [];
    S.current.granat = [];
    S.current.bosHp = 10;
    setSkor(0);
    setNyawa(3);
    setLevel(1);
    setMulai(true);
    setMenang(false);
    setPesan("LEVEL 1 - Tikus datang! Tembak!");
    bunyi("menang");
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = 360;
    canvas.height = 400;

    const gambar = (emoji: string, x: number, y: number, ukuran: number) => {
      ctx.font = `${ukuran}px Arial`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(emoji, x, y);
    };

    const buatMusuh = (tipe: string) => {
      return { tipe, x: 400, y: 310, hp: tipe === "anjing" ? 2 : tipe === "bos" ? 10 : 1, speed: tipe === "bos" ? 0.4 : 0.8 + Math.random() * 0.5 };
    };

    const tembak = () => {
      if (!S.current.mulai) { mulaiMain(); return; }
      S.current.peluru.push({ x: S.current.kucingX + 30, y: 300 + S.current.kucingY });
      bunyi("tembak");
      setPesan("DOR!");
    };
    const granat = () => {
      if (!S.current.mulai) { mulaiMain(); return; }
      S.current.granat.push({ x: S.current.kucingX + 20, y: 290 + S.current.kucingY, vy: -8 });
      bunyi("tembak");
      setPesan("GRANAT!");
    };
    const loncat = () => {
      if (!S.current.mulai) { mulaiMain(); return; }
      if (S.current.lompat === 0) { S.current.lompat = 1; bunyi("loncat"); }
    };
    (window as any).k_tembak = tembak;
    (window as any).k_granat = granat;
    (window as any).k_loncat = loncat;
    (window as any).k_kiri = (v: boolean) => { S.current.kiri = v; };
    (window as any).k_kanan = (v: boolean) => { S.current.kanan = v; };

    let anim: number;
    const loop = () => {
      anim = requestAnimationFrame(loop);
      const s = S.current;
      s.frame++;
      ctx.fillStyle = "#87ceeb";
      ctx.fillRect(0, 0, 360, 400);
      ctx.font = "40px Arial";
      ctx.fillText("☀️", 320, 40);
      ctx.fillText("☁️", (s.frame * 0.2) % 400 - 20, 50);
      ctx.fillText("☁️", ((s.frame * 0.2 + 180) % 400) - 20, 80);
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(0, 340, 360, 60);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(0, 340, 360, 10);
      for (let i = 0; i < 8; i++) {
        ctx.font = "16px Arial";
        ctx.fillText(i % 2 === 0 ? "🌼" : "🌸", i * 45 + 20, 355);
      }

      if (s.mulai) {
        if (s.kiri) s.kucingX = Math.max(10, s.kucingX - 3);
        if (s.kanan) s.kucingX = Math.min(300, s.kucingX + 3);
        if (s.lompat === 1) { s.kucingY -= 6; if (s.kucingY < -90) s.lompat = 2; }
        if (s.lompat === 2) { s.kucingY += 5; if (s.kucingY >= 0) { s.kucingY = 0; s.lompat = 0; } }

        const jeda = s.level === 1 ? 90 : s.level === 2 ? 70 : 100;
        if (s.frame % jeda === 0) {
          if (s.level === 1) s.musuh.push(buatMusuh("tikus"));
          if (s.level === 2) s.musuh.push(buatMusuh(Math.random() > 0.5 ? "tikus" : "anjing"));
          if (s.level === 3 && s.musuh.length === 0 && s.bosHp > 0) s.musuh.push(buatMusuh("bos"));
          if (s.level === 3 && Math.random() > 0.7) s.musuh.push(buatMusuh("tikus"));
        }

        if (s.skor >= 100 && s.level === 1) { s.level = 2; setLevel(2); setPesan("LEVEL 2! Anjing datang!"); bunyi("menang"); }
        if (s.skor >= 250 && s.level === 2) { s.level = 3; setLevel(3); setPesan("LEVEL 3! BOS DATANG!"); bunyi("menang"); }

        s.musuh.forEach((m: any) => {
          m.x -= m.speed + s.level * 0.2;
          s.peluru.forEach((p: any) => {
            if (Math.abs(p.x - m.x) < 25 && Math.abs(p.y - m.y) < 30) {
              m.hp -= 1;
              p.mati = true;
              bunyi("kena");
              if (m.hp <= 0) {
                if (m.tipe === "bos") {
                  s.bosHp = 0;
                  s.skor += 200;
                  setSkor(s.skor);
                  setPesan("BOS KALAH! KAMU MENANG!");
                  bunyi("menang");
                  s.mulai = false;
                  setMulai(false);
                  setMenang(true);
                } else {
                  s.skor += m.tipe === "anjing" ? 20 : 10;
                  setSkor(s.skor);
                  setPesan(m.tipe === "anjing" ? "Anjing kena! +20" : "Tikus kena! +10");
                }
              } else {
                if (m.tipe === "bos") { s.bosHp = m.hp; setPesan("BOS HP: " + m.hp + " / 10"); }
              }
            }
          });
          if (Math.abs(m.x - s.kucingX) < 30 && s.kucingY > -40) {
            m.hp = 0;
            s.nyawa -= 1;
            setNyawa(s.nyawa);
            bunyi("kalah");
            setPesan("Aduh kena! -1");
            if (s.nyawa <= 0) { s.mulai = false; setMulai(false); setPesan("Kalah! Pencet MAIN LAGI"); bunyi("kalah"); }
          }
        });
        s.musuh = s.musuh.filter((m: any) => m.hp > 0 && m.x > -30);

        s.peluru.forEach((p: any) => {
          p.x += 8;
          ctx.fillStyle = "#facc15";
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
          ctx.fill();
        });
        s.peluru = s.peluru.filter((p: any) => !p.mati && p.x < 380);

        s.granat.forEach((g: any) => {
          g.x += 4;
          g.vy += 0.5;
          g.y += g.vy;
          ctx.font = "24px Arial";
          ctx.fillText("💣", g.x, g.y);
          if (g.y >= 330) {
            ctx.font = "50px Arial";
            ctx.fillText("💥", g.x, 310);
            bunyi("boom");
            s.musuh = s.musuh.filter((m: any) => {
              if (Math.abs(m.x - g.x) < 60) {
                s.skor += 20;
                setSkor(s.skor);
                setPesan("BOOM! +20");
                if (m.tipe === "bos") {
                  m.hp -= 2;
                  s.bosHp = m.hp;
                  if (m.hp <= 0) {
                    s.skor += 200;
                    setSkor(s.skor);
                    s.mulai = false;
                    setMulai(false);
                    setMenang(true);
                    setPesan("BOS KALAH! MENANG!");
                    bunyi("menang");
                  }
                  return m.hp > 0;
                }
                return false;
              }
              return true;
            });
            g.mati = true;
          }
        });
        s.granat = s.granat.filter((g: any) => !g.mati);

        s.musuh.forEach((m: any) => {
          if (m.tipe === "tikus") gambar("🐀", m.x, m.y, 32);
          if (m.tipe === "anjing") gambar("🐶", m.x, m.y, 36);
          if (m.tipe === "bos") {
            gambar("👾", m.x, m.y, 60);
            ctx.fillStyle = "black";
            ctx.fillRect(80, 15, 200, 15);
            ctx.fillStyle = "red";
            ctx.fillRect(80, 15, 200 * (m.hp / 10), 15);
            ctx.fillStyle = "white";
            ctx.font = "bold 11px Arial";
            ctx.fillText("BOS HP: " + m.hp + "/10", 180, 27);
          }
        });

        gambar("🐱", s.kucingX, 300 + s.kucingY, 48);
        ctx.fillStyle = "#7c3aed";
        ctx.fillRect(s.kucingX - 28, 330 + s.kucingY, 56, 18);
        ctx.fillStyle = "white";
        ctx.font = "bold 10px Arial";
        ctx.fillText("TARNA AI", s.kucingX, 343 + s.kucingY);
      } else {
        gambar("🐱", 180, 300, 60);
        ctx.fillStyle = "#7c3aed";
        ctx.fillRect(152, 330, 56, 18);
        ctx.fillStyle = "white";
        ctx.font = "bold 10px Arial";
        ctx.fillText("TARNA AI", 180, 343);
        ctx.fillStyle = "black";
        ctx.font = "bold 16px Arial";
        ctx.fillText("Pencet MULAI MAIN!", 180, 180);
      }
    };
    loop();
    return () => cancelAnimationFrame(anim);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center p-4">
      <div className="w-full max-w-[360px] flex justify-between mb-2">
        <a href="/" className="bg-white text-black px-4 py-2 rounded-full font-bold text-sm">← Balik ke Tarna</a>
        <span className="bg-purple-600 px-3 py-2 rounded-full text-xs font-bold">2D • Ada Suara • Ada BOS</span>
      </div>
      <h1 className="text-2xl font-black">🐱 KUCING TARNA AI</h1>
      <p className="text-xs text-white/70">Musuh dari KANAN - Tembak ke KANAN</p>
      <div className="flex gap-2 my-2">
        <div className="bg-white text-black px-3 py-1 rounded-full font-bold text-sm">Skor: {skor}</div>
        <div className="bg-red-500 px-3 py-1 rounded-full font-bold text-sm">❤️ {nyawa}</div>
        <div className="bg-yellow-400 text-black px-3 py-1 rounded-full font-bold text-sm">LEVEL {level}</div>
      </div>
      <p className="text-yellow-300 text-xs font-bold h-4 text-center">{pesan}</p>
      <canvas ref={canvasRef} className="rounded-2xl overflow-hidden border-4 border-white w-[360px] h-[400px] bg-sky-300" />
      {!mulai && !menang && (
        <button onClick={mulaiMain} className="mt-3 bg-yellow-400 text-black px-8 py-3 rounded-full font-black">MULAI MAIN</button>
      )}
      {menang && (
        <div className="mt-3 bg-green-500 p-4 rounded-2xl text-center w-[360px]">
          <p className="font-black text-xl">🏆 KAMU MENANG! 🏆</p>
          <p className="text-sm">Skor Akhir: {skor}</p>
          <button onClick={mulaiMain} className="mt-2 bg-white text-black px-6 py-2 rounded-full font-black">MAIN LAGI</button>
          <a href="/" className="block mt-2 bg-black text-white px-6 py-2 rounded-full font-bold text-sm">Balik ke Tarna AI</a>
        </div>
      )}
      <div className="mt-3 w-[360px] max-w-full">
        <div className="flex justify-between items-end">
          <div className="flex gap-2">
            <button onPointerDown={() => (window as any).k_kiri(true)} onPointerUp={() => (window as any).k_kiri(false)} onPointerLeave={() => (window as any).k_kiri(false)} className="w-[64px] h-[64px] rounded-full bg-white/25 border-2 border-white/60 text-white text-3xl font-black">←</button>
            <button onPointerDown={() => (window as any).k_kanan(true)} onPointerUp={() => (window as any).k_kanan(false)} onPointerLeave={() => (window as any).k_kanan(false)} className="w-[64px] h-[64px] rounded-full bg-white/25 border-2 border-white/60 text-white text-3xl font-black">→</button>
          </div>
          <div className="flex gap-2">
            <button onPointerDown={() => (window as any).k_loncat()} className="w-[68px] h-[64px] rounded-xl bg-white/25 border-2 border-white/60 text-white flex flex-col items-center justify-center"><span>⬆️</span><span className="text-[10px] font-black">JUMP</span></button>
            <button onPointerDown={() => (window as any).k_tembak()} className="w-[68px] h-[64px] rounded-xl bg-red-500/70 border-2 border-white/60 text-white flex flex-col items-center justify-center"><span>🎯</span><span className="text-[10px] font-black">SHOOT</span></button>
            <button onPointerDown={() => (window as any).k_granat()} className="w-[68px] h-[64px] rounded-xl bg-black/60 border-2 border-white/60 text-white flex flex-col items-center justify-center"><span>💣</span><span className="text-[10px] font-black">GRENADE</span></button>
          </div>
        </div>
      </div>
      <p className="text-white/60 text-xs mt-2 text-center">Level 1: Tikus (100 poin naik Level 2)<br />Level 2: + Anjing (250 poin naik Level 3)<br />Level 3: BOS HP 10 - Kalahkan BOS untuk MENANG!</p>
    </div>
  );
}
