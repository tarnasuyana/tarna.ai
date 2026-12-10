"use client";
import { useState, useEffect, useRef } from "react";

const LAYAR_W = 360;
const LAYAR_H = 480;
const DUNIA_W = 2000;
const TANAH_Y = 400;

function bunyi(jenis: string) {
  try {
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    if (jenis === "loncat") { osc.frequency.value = 500; osc.type = "square"; gain.gain.value = 0.05; }
    if (jenis === "tembak") { osc.frequency.value = 900; osc.type = "square"; gain.gain.value = 0.05; }
    if (jenis === "granat") { osc.frequency.value = 300; osc.type = "sawtooth"; gain.gain.value = 0.05; }
    if (jenis === "ledak") { osc.frequency.setValueAtTime(200, ctx.currentTime); osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.3); osc.type = "sawtooth"; gain.gain.value = 0.1; }
    if (jenis === "kena") { osc.frequency.value = 150; osc.type = "sawtooth"; gain.gain.value = 0.08; }
    if (jenis === "skor") { osc.frequency.value = 1200; osc.type = "sine"; gain.gain.value = 0.05; }
    if (jenis === "naik") { osc.frequency.setValueAtTime(400, ctx.currentTime); osc.frequency.linearRampToValueAtTime(900, ctx.currentTime + 0.3); osc.type = "square"; gain.gain.value = 0.07; }
    if (jenis === "menang") { osc.frequency.setValueAtTime(500, ctx.currentTime); osc.frequency.linearRampToValueAtTime(1000, ctx.currentTime + 0.5); osc.type = "square"; gain.gain.value = 0.08; }
    osc.start(); osc.stop(ctx.currentTime + 0.4);
  } catch {}
}

const LEVEL_DATA: any = {
  1: { nama: "🌿 LEVEL 1 - Padang Rumput", target: 50, bg: "from-sky-300 via-sky-100 to-green-100", tanah: "bg-green-500", musuh: ["🐀"] },
  2: { nama: "🌳 LEVEL 2 - Hutan Gelap", target: 150, bg: "from-emerald-900 via-emerald-800 to-green-900", tanah: "bg-emerald-800", musuh: ["🐀", "🐶"] },
  3: { nama: "🏙️ LEVEL 3 - Kota Tarna - LAWAN BOS!", target: 300, bg: "from-orange-300 via-slate-300 to-slate-400", tanah: "bg-slate-600", musuh: ["🐀", "🐶", "👾"] },
};

export default function KucingTarna() {
  const [mulai, setMulai] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [menang, setMenang] = useState(false);
  const [skor, setSkor] = useState(0);
  const [nyawa, setNyawa] = useState(3);
  const [level, setLevel] = useState(1);
  const [suaraAktif, setSuaraAktif] = useState(true);
  const [pesanLevel, setPesanLevel] = useState("");
  const [musuhDekat, setMusuhDekat] = useState(false);

  const kucing = useRef({ x: 60, y: TANAH_Y - 42, vy: 0, diTanah: true, arah: 1 });
  const kamera = useRef(0);
  const peluru = useRef<any[]>([]);
  const granat = useRef<any[]>([]);
  const musuh = useRef<any[]>([]);
  const ledakan = useRef<any[]>([]);
  const bos = useRef<any>(null);
  const tombol = useRef({ kiri: false, kanan: false });
  const suaraRef = useRef(true);
  const levelRef = useRef(1);
  const skorRef = useRef(0);
  const [render, setRender] = useState(0);

  useEffect(() => { suaraRef.current = suaraAktif; }, [suaraAktif]);
  useEffect(() => { levelRef.current = level; }, [level]);

  const PLATFORM = [
    { x: 250, y: 310, w: 120 },
    { x: 500, y: 250, w: 130 },
    { x: 760, y: 300, w: 120 },
    { x: 950, y: 220, w: 130 },
    { x: 1300, y: 280, w: 130 },
    { x: 1600, y: 240, w: 130 },
  ];

  const buatMusuh = (lvl: number) => {
    const list = LEVEL_DATA[lvl].musuh;
    const hasil = [];
    const baseX = kucing.current.x + 600;
    for (let i = 0; i < 4; i++) {
      const tipe = list[Math.floor(Math.random() * list.length)];
      hasil.push({ x: baseX + i * 300, y: TANAH_Y - 32, hp: tipe === "🐶" ? 2 : 1, tipe });
    }
    return hasil;
  };

  const mulaiMain = () => {
    kucing.current = { x: 60, y: TANAH_Y - 42, vy: 0, diTanah: true, arah: 1 };
    kamera.current = 0; peluru.current = []; granat.current = []; ledakan.current = [];
    bos.current = null;
    musuh.current = buatMusuh(1);
    skorRef.current = 0;
    setSkor(0); setNyawa(3); setLevel(1); levelRef.current = 1;
    setGameOver(false); setMenang(false); setMulai(true);
    setPesanLevel("LEVEL 1 - Tikus datang dari jauh!");
    setTimeout(() => setPesanLevel(""), 2500);
  };

  const naikLevel = (lvlBaru: number) => {
    if (suaraRef.current) bunyi("naik");
    setLevel(lvlBaru); levelRef.current = lvlBaru;
    kucing.current.x = 60; kamera.current = 0;
    peluru.current = []; granat.current = [];
    musuh.current = buatMusuh(lvlBaru);
    if (lvlBaru === 3) {
      bos.current = { x: 1700, y: TANAH_Y - 70, hp: 20, maxHp: 20, tipe: "👹" };
      setPesanLevel("⚠️ BOS BESAR MUNCUL JAUH DI DEPAN! ⚠️");
    } else setPesanLevel(LEVEL_DATA[lvlBaru].nama);
    setTimeout(() => setPesanLevel(""), 2500);
  };

  const loncat = () => { if (!mulai || gameOver || menang) return; if (kucing.current.diTanah) { kucing.current.vy = -13; kucing.current.diTanah = false; if (suaraRef.current) bunyi("loncat"); } };
  const tembak = () => { if (!mulai || gameOver || menang) return; peluru.current.push({ x: kucing.current.x + (kucing.current.arah === 1 ? 38 : -8), y: kucing.current.y + 16, arah: kucing.current.arah }); if (suaraRef.current) bunyi("tembak"); };
  const lemparGranat = () => { if (!mulai || gameOver || menang) return; granat.current.push({ x: kucing.current.x + 15, y: kucing.current.y, vx: kucing.current.arah * 5.5, vy: -9 }); if (suaraRef.current) bunyi("granat"); };

  useEffect(() => {
    if (!mulai || gameOver || menang) return;
    const timer = setInterval(() => {
      const k = kucing.current;
      if (tombol.current.kiri) { k.x = Math.max(0, k.x - 4); k.arah = -1; }
      if (tombol.current.kanan) { k.x = Math.min(DUNIA_W - 40, k.x + 4); k.arah = 1; }
      k.vy += 0.6; k.y += k.vy;
      let diPlatform = false;
      if (k.vy >= 0) {
        for (const p of PLATFORM) {
          if (k.x + 20 > p.x && k.x + 10 < p.x + p.w && k.y + 42 >= p.y && k.y + 42 <= p.y + 18) { k.y = p.y - 42; k.vy = 0; k.diTanah = true; diPlatform = true; }
        }
      }
      if (!diPlatform) {
        if (k.y >= TANAH_Y - 42) { k.y = TANAH_Y - 42; k.vy = 0; k.diTanah = true; }
        else if (k.y < TANAH_Y - 42 && k.vy !== 0) { k.diTanah = false; }
      }
      kamera.current = Math.max(0, Math.min(DUNIA_W - LAYAR_W, k.x - 60));
      musuh.current = musuh.current.map(m => ({ ...m, x: m.x - (levelRef.current === 1 ? 0.8 : levelRef.current === 2 ? 1.2 : 1.6) })).filter(m => m.x > 0);
      const adaMusuhDiDepan = musuh.current.some(m => m.x > k.x + 250 && m.x < k.x + 600);
      setMusuhDekat(adaMusuhDiDepan);
      peluru.current = peluru.current.map(p => ({ ...p, x: p.x + p.arah * 9 })).filter(p => p.x > 0 && p.x < DUNIA_W);
      peluru.current.forEach(p => {
        musuh.current.forEach(m => {
          if (Math.abs(p.x - m.x) < 28 && Math.abs(p.y - m.y) < 28) { m.hp -= 1; if (m.hp <= 0) { skorRef.current += m.tipe === "🐶" ? 20 : 10; setSkor(skorRef.current); if (suaraRef.current) bunyi("skor"); } }
        });
        if (bos.current && Math.abs(p.x - bos.current.x) < 40 && Math.abs(p.y - bos.current.y) < 40) {
          bos.current.hp -= 1;
          if (bos.current.hp <= 0) { skorRef.current += 100; setSkor(skorRef.current); if (suaraRef.current) bunyi("menang"); setMenang(true); setMulai(false); }
        }
      });
      musuh.current = musuh.current.filter(m => m.hp > 0);
      granat.current = granat.current.map(g => {
        g.vy += 0.5; g.x += g.vx; g.y += g.vy;
        if (g.y >= TANAH_Y - 15) {
          ledakan.current.push({ x: g.x, y: TANAH_Y - 25, waktu: 22 });
          if (suaraRef.current) bunyi("ledak");
          musuh.current = musuh.current.filter(m => { if (Math.abs(m.x - g.x) < 90) { skorRef.current += 20; setSkor(skorRef.current); return false; } return true; });
          if (bos.current && Math.abs(bos.current.x - g.x) < 90) { bos.current.hp -= 3; if (bos.current.hp <= 0) { skorRef.current += 100; setSkor(skorRef.current); if (suaraRef.current) bunyi("menang"); setMenang(true); setMulai(false); } }
          return null;
        }
        return g;
      }).filter(Boolean) as any[];
      ledakan.current = ledakan.current.map(l => ({ ...l, waktu: l.waktu - 1 })).filter(l => l.waktu > 0);
      musuh.current.forEach(m => {
        if (Math.abs(m.x - k.x) < 28 && Math.abs(m.y - k.y) < 32) {
          m.hp = 0; if (suaraRef.current) bunyi("kena");
          setNyawa(n => { if (n - 1 <= 0) { setGameOver(true); setMulai(false); } return n - 1; });
          k.x = Math.max(0, k.x - 40);
        }
      });
      musuh.current = musuh.current.filter(m => m.hp > 0);
      if (bos.current && Math.abs(bos.current.x - k.x) < 50 && Math.abs(bos.current.y - k.y) < 50) {
        if (suaraRef.current) bunyi("kena");
        setNyawa(n => { if (n - 1 <= 0) { setGameOver(true); setMulai(false); } return n - 1; });
        k.x = Math.max(0, k.x - 60);
      }
      if (levelRef.current === 1 && skorRef.current >= 50) naikLevel(2);
      if (levelRef.current === 2 && skorRef.current >= 150) naikLevel(3);
      if (musuh.current.length === 0 && !bos.current) musuh.current = buatMusuh(levelRef.current);
      if (levelRef.current === 3 && musuh.current.length === 0 && bos.current) musuh.current = buatMusuh(3).slice(0, 2);
      setRender(r => r + 1);
    }, 30);
    return () => clearInterval(timer);
  }, [mulai, gameOver, menang]);

  const cam = kamera.current;
  const lvlInfo = LEVEL_DATA[level];

  // === TOMBOL PERSIS GAMBAR LANDSCAPE ITU ===
  // Kiri: 2 bulat kaca ← →  |  Kanan: 3 kotak kaca JUMP - SHOOT - GRENADE
  const TombolKaca = () => (
    <div className="flex justify-between items-end w-full px-2">
      {/* KIRI - BULAT KACA */}
      <div className="flex gap-3">
        <button
          onTouchStart={() => tombol.current.kiri = true} onTouchEnd={() => tombol.current.kiri = false}
          onMouseDown={() => tombol.current.kiri = true} onMouseUp={() => tombol.current.kiri = false} onMouseLeave={() => tombol.current.kiri = false}
          className="w-[68px] h-[68px] rounded-full bg-white/20 border-2 border-white/50 backdrop-blur-md text-white text-3xl font-black flex items-center justify-center active:bg-white/40 shadow-lg"
        >←</button>
        <button
          onTouchStart={() => tombol.current.kanan = true} onTouchEnd={() => tombol.current.kanan = false}
          onMouseDown={() => tombol.current.kanan = true} onMouseUp={() => tombol.current.kanan = false} onMouseLeave={() => tombol.current.kanan = false}
          className="w-[68px] h-[68px] rounded-full bg-white/20 border-2 border-white/50 backdrop-blur-md text-white text-3xl font-black flex items-center justify-center active:bg-white/40 shadow-lg"
        >→</button>
      </div>
      {/* KANAN - KOTAK KACA */}
      <div className="flex gap-2">
        <button onClick={loncat} className="w-[72px] h-[68px] rounded-xl bg-white/20 border-2 border-white/50 backdrop-blur-md text-white flex flex-col items-center justify-center active:bg-white/40 shadow-lg">
          <span className="text-lg leading-none">⬆️</span><span className="text-[11px] font-black">JUMP</span><span className="text-[13px] font-black">JUMP</span>
        </button>
        <button onClick={tembak} className="w-[72px] h-[68px] rounded-xl bg-white/20 border-2 border-white/50 backdrop-blur-md text-white flex flex-col items-center justify-center active:bg-white/40 shadow-lg">
          <span className="text-lg leading-none">🎯</span><span className="text-[11px] font-black">SHOOT</span><span className="text-[13px] font-black">SHOOT</span>
        </button>
        <button onClick={lemparGranat} className="w-[72px] h-[68px] rounded-xl bg-white/20 border-2 border-white/50 backdrop-blur-md text-white flex flex-col items-center justify-center active:bg-white/40 shadow-lg">
          <span className="text-lg leading-none">💣</span><span className="text-[11px] font-black">GRENADE</span><span className="text-[12px] font-black">GRENADE</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-sky-400 flex flex-col items-center p-4 select-none">
      <div className="w-full max-w-[360px] flex justify-between items-center mb-2">
        <a href="/" className="bg-white text-black px-4 py-2 rounded-full font-bold text-sm">← Balik ke Tarna</a>
        <button onClick={() => setSuaraAktif(!suaraAktif)} className="bg-white/90 px-3 py-2 rounded-full text-xs font-bold">{suaraAktif ? "🔊 Suara: ON" : "🔇 Suara: OFF"}</button>
      </div>

      <h1 className="text-2xl font-black text-white drop-shadow">🐱 KUCING TARNA AI</h1>
      <p className="text-white text-xs mb-1">{lvlInfo.nama}</p>

      <div className="flex gap-1 mb-2 flex-wrap justify-center">
        <div className="bg-white text-black px-2 py-1 rounded-full font-bold text-xs">Skor: {skor}</div>
        <div className="bg-red-500 text-white px-2 py-1 rounded-full font-bold text-xs">❤️ {nyawa}</div>
        <div className="bg-yellow-400 text-black px-2 py-1 rounded-full font-bold text-xs">Target: {lvlInfo.target}</div>
        <div className="bg-purple-600 text-white px-2 py-1 rounded-full font-bold text-xs">Level {level}/3</div>
      </div>

      {bos.current && level === 3 && (
        <div className="w-[360px] max-w-full mb-1">
          <p className="text-center text-xs font-black text-white">👹 BOS BESAR - {bos.current.hp}/{bos.current.maxHp}</p>
          <div className="h-[12px] bg-black/50 rounded-full overflow-hidden"><div className="h-full bg-red-500" style={{ width: `${(bos.current.hp / bos.current.maxHp) * 100}%` }} /></div>
        </div>
      )}

      {/* GAME SCREEN */}
      <div className={`relative overflow-hidden rounded-2xl border-4 border-white bg-gradient-to-b ${lvlInfo.bg}`} style={{ width: LAYAR_W, height: LAYAR_H }}>
        <div className="absolute top-0 left-0" style={{ width: DUNIA_W, height: LAYAR_H, transform: `translateX(${-cam}px)` }}>
          <div className="absolute top-4 left-[80px] text-4xl">☁️</div>
          <div className="absolute top-8 left-[450px] text-3xl">☁️</div>
          <div className="absolute top-6 left-[850px] text-4xl">☁️</div>
          <div className="absolute top-4 left-[1400px] text-4xl">☁️</div>
          <div className="absolute text-[60px]" style={{ top: 290, left: 150 }}>🌳</div>
          <div className="absolute text-[60px]" style={{ top: 290, left: 600 }}>🌳</div>
          <div className="absolute text-[70px]" style={{ top: 270, left: 950 }}>{level === 3 ? "🏢" : "🏠"}</div>
          <div className="absolute text-[60px]" style={{ top: 290, left: 1450 }}>🌳</div>
          <div className="absolute text-[70px]" style={{ top: 270, left: 1750 }}>🏠</div>
          {PLATFORM.map((p, i) => (
            <div key={i} className="absolute bg-amber-600 border-2 border-amber-800 rounded flex items-center justify-center" style={{ left: p.x, top: p.y, width: p.w, height: 20 }}><span className="text-xs">🧱🧱🧱</span></div>
          ))}
          <div className={`absolute bottom-0 left-0 w-full ${lvlInfo.tanah} border-t-4 border-black/30 flex justify-center`} style={{ height: LAYAR_H - TANAH_Y }}>
            <span className="text-xs font-bold text-white mt-1">{level === 1 ? "🌿 PADANG RUMPUT - LUAS 2000" : level === 2 ? "🌳 HUTAN GELAP" : "🏙️ KOTA TARNA"}</span>
          </div>
          <div className="absolute leading-none text-center" style={{ left: kucing.current.x, top: kucing.current.y, transform: `scaleX(${kucing.current.arah})` }}>
            <div className="text-[42px]">🐱</div>
            <div className="bg-purple-600 text-white text-[8px] font-black px-1 py-[1px] rounded-full -mt-1">TARNA AI</div>
          </div>
          {musuh.current.map((m, i) => (
            <div key={i} className="absolute text-[32px]" style={{ left: m.x, top: m.y }}>{m.tipe}</div>
          ))}
          {bos.current && (
            <div className="absolute text-[70px] leading-none text-center" style={{ left: bos.current.x, top: bos.current.y }}>👹<div className="text-[10px] font-black bg-red-600 text-white px-1 rounded">BOS</div></div>
          )}
          {peluru.current.map((p, i) => (
            <div key={i} className="absolute w-[16px] h-[7px] bg-yellow-400 rounded-full border border-black" style={{ left: p.x, top: p.y }} />
          ))}
          {granat.current.map((g, i) => (
            <div key={i} className="absolute text-[24px]" style={{ left: g.x, top: g.y }}>💣</div>
          ))}
          {ledakan.current.map((l, i) => (
            <div key={i} className="absolute text-[70px] animate-ping" style={{ left: l.x - 25, top: l.y - 25 }}>💥</div>
          ))}
        </div>

        {musuhDekat && mulai && (
          <div className="absolute top-12 right-2 bg-red-500 text-white text-xs font-black px-2 py-1 rounded-full animate-bounce z-20">❗ Tikus datang dari kanan!</div>
        )}

        {pesanLevel && (
          <div className="absolute top-10 left-0 w-full text-center z-20"><span className="bg-yellow-400 text-black font-black px-4 py-2 rounded-full">{pesanLevel}</span></div>
        )}

        {/* TOMBOL KACA - LANDSCAPE: DI DALAM GAME, TRANSPARAN */}
        <div className="hidden landscape:block absolute bottom-2 left-0 w-full z-20">
          <TombolKaca />
        </div>

        {menang && (
          <div className="absolute inset-0 bg-yellow-400/95 flex flex-col items-center justify-center z-30 p-4 text-center">
            <p className="text-6xl">🏆🎉</p>
            <p className="font-black text-2xl text-black mt-2">KAMU MENANG!</p>
            <p className="text-black text-sm mt-1">Kucing Tarna AI berhasil mengalahkan BOS!</p>
            <p className="font-black text-black mt-2">Skor Akhir: {skor}</p>
            <p className="text-xs text-black/70 mt-1">Tamat Level 3 - Level 4 Terkunci 🔒</p>
            <p className="text-xs bg-black text-white px-3 py-1 rounded-full mt-2">masih tutup untuk buka Level 4!</p>
            <button onClick={mulaiMain} className="mt-4 bg-black text-white px-8 py-3 rounded-full font-black">MAIN LAGI</button>
            <a href="/" className="mt-2 bg-white text-black px-6 py-2 rounded-full font-bold text-sm">← Balik ke Tarna</a>
          </div>
        )}

        {!mulai && !menang && (
          <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-10">
            <p className="text-5xl">🐱✨</p>
            <p className="font-black text-xl text-white mt-2">{gameOver ? "Kucing Kalah! 😿" : "KUCING TARNA AI"}</p>
            <p className="text-white text-sm mb-1">{gameOver ? `Skor: ${skor} - Level ${level}` : "Tikus datang dari jauh, siap-siap!"}</p>
            <p className="text-yellow-300 text-xs mb-4">Level 1 Tikus • Level 2 + Anjing • Level 3 + BOS</p>
            <button onClick={mulaiMain} className="bg-yellow-400 text-black px-8 py-3 rounded-full font-black text-lg">{gameOver ? "MAIN LAGI" : "MULAI MAIN"}</button>
          </div>
        )}
      </div>

      {/* TOMBOL KACA - PORTRAIT: DI LUAR GAME, TAPI MODELNYA SAMA PERSIS */}
      <div className="mt-3 w-[360px] max-w-full portrait:block landscape:hidden">
        <div className="bg-black/10 rounded-2xl py-2">
          <TombolKaca />
        </div>
      </div>
      <p className="text-white/80 text-xs mt-2 text-center">Kiri: bulat kaca ← → • Kanan: kotak kaca JUMP - SHOOT - GRENADE</p>
    </div>
  );
}
