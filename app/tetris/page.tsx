"use client";
import { useState, useEffect } from "react";

const COLS = 10;
const ROWS = 20;

const SHAPES: any = {
  I: [[1, 1, 1, 1]],
  O: [[1, 1], [1, 1]],
  T: [[0, 1, 0], [1, 1, 1]],
  S: [[0, 1, 1], [1, 1, 0]],
  Z: [[1, 1, 0], [0, 1, 1]],
  J: [[1, 0, 0], [1, 1, 1]],
  L: [[0, 0, 1], [1, 1, 1]],
};

const COLORS: any = {
  I: "bg-cyan-400",
  O: "bg-yellow-400",
  T: "bg-purple-500",
  S: "bg-green-500",
  Z: "bg-red-500",
  J: "bg-blue-500",
  L: "bg-orange-500",
};

const BALOK_AWAL = { type: "T", shape: SHAPES.T, x: 3, y: 0 };

function buatBalok() {
  const keys = Object.keys(SHAPES);
  const type = keys[Math.floor(Math.random() * keys.length)];
  return { type, shape: SHAPES[type], x: 3, y: 0 };
}

function bunyi(jenis: string) {
  try {
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (jenis === "geser") { osc.frequency.value = 300; osc.type = "square"; gain.gain.value = 0.05; }
    if (jenis === "putar") { osc.frequency.value = 500; osc.type = "square"; gain.gain.value = 0.06; }
    if (jenis === "jatuh") { osc.frequency.value = 200; osc.type = "sawtooth"; gain.gain.value = 0.06; }
    if (jenis === "ledak") {
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(800, ctx.currentTime + 0.1);
      osc.frequency.linearRampToValueAtTime(1200, ctx.currentTime + 0.2);
      osc.type = "square"; gain.gain.value = 0.08;
    }
    if (jenis === "gameover") { osc.frequency.value = 150; osc.type = "sawtooth"; gain.gain.value = 0.08; }
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch {}
}

export default function TetrisPage() {
  const [board, setBoard] = useState<any[][]>([]);
  const [piece, setPiece] = useState<any>(BALOK_AWAL);
  const [score, setScore] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [over, setOver] = useState(false);
  const [meledakBaris, setMeledakBaris] = useState<number[]>([]);
  const [suaraAktif, setSuaraAktif] = useState(true);
  const [tulisanBoom, setTulisanBoom] = useState("");

  useEffect(() => {
    const awal: any[][] = [];
    for (let i = 0; i < ROWS; i++) awal.push(Array(COLS).fill(null));
    setBoard(awal);
    setPiece(buatBalok());
  }, []);

  const nabrak = (p: any, b: any, dx: number, dy: number) => {
    if (!b.length) return false;
    for (let y = 0; y < p.shape.length; y++) {
      for (let x = 0; x < p.shape[y].length; x++) {
        if (p.shape[y][x]) {
          const nx = p.x + x + dx;
          const ny = p.y + y + dy;
          if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
          if (ny >= 0 && b[ny] && b[ny][nx]) return true;
        }
      }
    }
    return false;
  };

  const gerak = (dx: number, dy: number) => {
    if (!playing || over) return;
    if (!nabrak(piece, board, dx, dy)) {
      setPiece({ ...piece, x: piece.x + dx, y: piece.y + dy });
      if (suaraAktif && dx !== 0) bunyi("geser");
    } else if (dy === 1) {
      kunciBalok();
    }
  };

  const kunciBalok = () => {
    if (suaraAktif) bunyi("jatuh");
    const baru = board.map((r) => [...r]);
    piece.shape.forEach((row: any, y: number) => {
      row.forEach((v: any, x: number) => {
        if (v) {
          const ny = piece.y + y;
          const nx = piece.x + x;
          if (ny >= 0 && ny < ROWS) baru[ny][nx] = piece.type;
        }
      });
    });
    const barisPenuh: number[] = [];
    baru.forEach((row, idx) => {
      if (row.every((c: any) => c)) barisPenuh.push(idx);
    });

    if (barisPenuh.length > 0) {
      setMeledakBaris(barisPenuh);
      if (suaraAktif) bunyi("ledak");
      const tambah = barisPenuh.length * 100;
      setScore((s) => s + tambah);
      setTulisanBoom(`💥 BOOM! +${tambah}`);
      setTimeout(() => setTulisanBoom(""), 1000);
      setTimeout(() => {
        const sisa = baru.filter((_, idx) => !barisPenuh.includes(idx));
        while (sisa.length < ROWS) sisa.unshift(Array(COLS).fill(null));
        setBoard(sisa);
        setMeledakBaris([]);
        const next = buatBalok();
        if (nabrak(next, sisa, 0, 0)) { setOver(true); setPlaying(false); if (suaraAktif) bunyi("gameover"); }
        setPiece(next);
      }, 300);
      setBoard(baru);
      return;
    }

    const next = buatBalok();
    if (nabrak(next, baru, 0, 0)) { setOver(true); setPlaying(false); if (suaraAktif) bunyi("gameover"); }
    setBoard(baru);
    setPiece(next);
  };

  const putar = () => {
    if (!playing) return;
    const baru = piece.shape[0].map((_: any, i: number) => piece.shape.map((r: any) => r[i]).reverse());
    const np = { ...piece, shape: baru };
    if (!nabrak(np, board, 0, 0)) { setPiece(np); if (suaraAktif) bunyi("putar"); }
  };

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => { gerak(0, 1); }, 700);
    return () => clearInterval(t);
  });

  const mulai = () => {
    const awal: any[][] = [];
    for (let i = 0; i < ROWS; i++) awal.push(Array(COLS).fill(null));
    setBoard(awal);
    setScore(0);
    setOver(false);
    setPlaying(true);
    setPiece(buatBalok());
    setTulisanBoom("");
  };

  const tampil: any[][] = board.map((r) => [...r]);
  if (tampil.length && piece) {
    piece.shape.forEach((row: any, y: number) => {
      row.forEach((v: any, x: number) => {
        if (v) {
          const ny = piece.y + y;
          const nx = piece.x + x;
          if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) tampil[ny][nx] = piece.type;
        }
      });
    });
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center p-4">
      {/* TOMBOL BALIK - SUDAH PINDAH KE ATAS, JAUH DARI TOMBOL MAIN */}
      <div className="w-full max-w-[320px] flex justify-start mb-3">
        <a href="/" className="bg-white text-black px-4 py-2 rounded-full font-bold text-sm">← Balik ke Tarna</a>
      </div>

      <h1 className="text-2xl font-bold">🎮 TETRIS - TARNA AI</h1>
      <div className="flex gap-3 items-center mt-1 mb-3">
        <p className="text-white/60 text-sm">Skor: {score}</p>
        <button onClick={() => setSuaraAktif(!suaraAktif)} className="bg-white/10 px-3 py-1 rounded-full text-xs">
          {suaraAktif ? "🔊 Suara: ON" : "🔇 Suara: OFF"}
        </button>
      </div>

      <div className="relative">
        <div className="grid gap-[2px] bg-white/10 p-2 rounded-xl" style={{ gridTemplateColumns: `repeat(${COLS}, 24px)` }}>
          {tampil.flat().map((c: any, i: number) => {
            const baris = Math.floor(i / COLS);
            const lagiMeledak = meledakBaris.includes(baris);
            return <div key={i} className={`w-[24px] h-[24px] rounded-[4px] transition-all ${lagiMeledak ? "bg-white scale-110 shadow-[0_0_15px_white]" : c ? COLORS[c] : "bg-white/5"}`} />;
          })}
        </div>
        {tulisanBoom && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-yellow-400 text-black font-black text-xl px-4 py-2 rounded-full shadow-[0_0_25px_yellow] animate-bounce">
              {tulisanBoom}
            </div>
          </div>
        )}
      </div>

      {!playing && (
        <button onClick={mulai} className="mt-4 bg-purple-600 px-8 py-4 rounded-full font-bold text-lg">
          {over ? "MAIN LAGI" : "MULAI MAIN"}
        </button>
      )}
      {over && <p className="mt-2 text-red-400 font-bold">GAME OVER!</p>}

      {/* TOMBOL MAIN - SUDAH DIPERBESAR, JARAKNYA LEBIH JAUH BIAR TIDAK SALAH PENCET */}
      <div className="flex gap-3 mt-6">
        <button onClick={() => gerak(-1, 0)} className="bg-white/20 w-[70px] h-[70px] rounded-2xl text-3xl font-bold active:bg-white/40">←</button>
        <button onClick={() => gerak(1, 0)} className="bg-white/20 w-[70px] h-[70px] rounded-2xl text-3xl font-bold active:bg-white/40">→</button>
        <button onClick={putar} className="bg-purple-600 w-[70px] h-[70px] rounded-2xl text-3xl font-bold active:bg-purple-500">↻</button>
        <button onClick={() => gerak(0, 1)} className="bg-white/20 w-[70px] h-[70px] rounded-2xl text-3xl font-bold active:bg-white/40">↓</button>
      </div>

    </div>
  );
}
