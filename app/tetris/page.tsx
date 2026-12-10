"use client";
import { useEffect, useRef, useState } from "react";

const COLS = 10;
const ROWS = 20;
const WARNA: any = {
  I: "#22d3ee", O: "#facc15", T: "#a855f7", S: "#22c55e",
  Z: "#ef4444", J: "#3b82f6", L: "#f97316"
};
const BENTUK: any = {
  I: [[1,1,1,1]],
  O: [[1,1],[1,1]],
  T: [[0,1,0],[1,1,1]],
  S: [[0,1,1],[1,1,0]],
  Z: [[1,1,0],[0,1,1]],
  J: [[1,0,0],[1,1,1]],
  L: [[0,0,1],[1,1,1]],
};
const TIPE = ["I","O","T","S","Z","J","L"];

export default function Tetris() {
  const canvasRef = useRef<any>(null);
  const audioRef = useRef<any>(null);
  const [skor, setSkor] = useState(0);
  const [level, setLevel] = useState(1);
  const [garis, setGaris] = useState(0);
  const [mulai, setMulai] = useState(false);
  const [kalah, setKalah] = useState(false);
  const [pesan, setPesan] = useState("Pencet MULAI MAIN! Susun balok sampai penuh 1 baris!");

  const S = useRef({
    mulai: false, papan: [] as any[], blok: null as any, blokX: 3, blokY: 0, tipe: "T",
    skor: 0, garis: 0, level: 1, frame: 0, jatuhCepat: false
  });

  // === SUARA - 1 MESIN SAJA, BIAR TIDAK PATAH / HILANG ===
  const dapatAudio = () => {
    if (!audioRef.current) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0.25;
      master.connect(ctx.destination);
      audioRef.current = { ctx, master };
    }
    if (audioRef.current.ctx.state === "suspended") audioRef.current.ctx.resume();
    return audioRef.current;
  };

  const bunyi = (tipe: string) => {
    try {
      const { ctx, master } = dapatAudio();
      const now = ctx.currentTime;
      const main = (f1: number, f2: number, dur: number, jenis: OscillatorType, vol: number, delay = 0) => {
        const t = now + delay;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g); g.connect(master);
        o.type = jenis;
        o.frequency.setValueAtTime(f1, t);
        o.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.start(t); o.stop(t + dur + 0.05);
      };
      if (tipe === "gerak") main(400, 500, 0.06, "sine", 0.15);
      if (tipe === "putar") main(500, 800, 0.1, "sine", 0.2);
      if (tipe === "jatuh") main(300, 150, 0.12, "square", 0.2);
      if (tipe === "boom") { main(120, 40, 0.5, "sine", 0.6); main(800, 200, 0.25, "sawtooth", 0.25, 0.05); }
      if (tipe === "boomBesar") { main(120, 30, 0.7, "sine", 0.7); main(1000, 100, 0.4, "sawtooth", 0.35, 0.05); main(523, 1046, 0.3, "sine", 0.3, 0.1); }
      if (tipe === "kalah") main(300, 60, 0.6, "sawtooth", 0.3);
      if (tipe === "menang") [523,659,784,1046].forEach((f,i)=> main(f, f, 0.3, "sine", 0.3, i*0.14));
    } catch(e){}
  };

  const buatPapan = () => Array.from({length: ROWS}, () => Array(COLS).fill(""));
  const acakBlok = () => {
    const t = TIPE[Math.floor(Math.random()*TIPE.length)];
    return { bentuk: BENTUK[t], tipe: t };
  };

  const mulaiMain = () => {
    S.current.papan = buatPapan();
    const b = acakBlok();
    S.current.blok = b.bentuk;
    S.current.tipe = b.tipe;
    S.current.blokX = 3; S.current.blokY = 0;
    S.current.skor = 0; S.current.garis = 0; S.current.level = 1; S.current.mulai = true;
    setSkor(0); setLevel(1); setGaris(0); setMulai(true); setKalah(false);
    setPesan("Main! ← → geser, ↓ cepat, PUTAR, JATUH!");
    bunyi("menang");
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = 300; canvas.height = 600;
    const BS = 30;

    const nabrak = (bentuk: any, x: number, y: number) => {
      for (let r=0; r<bentuk.length; r++) for (let c=0; c<bentuk[r].length; c++) {
        if (!bentuk[r][c]) continue;
        const nx = x+c, ny = y+r;
        if (nx<0 || nx>=COLS || ny>=ROWS) return true;
        if (ny>=0 && S.current.papan[ny][nx]) return true;
      }
      return false;
    };

    const kunciBlok = () => {
      const s = S.current;
      const b = s.blok;
      for (let r=0; r<b.length; r++) for (let c=0; c<b[r].length; c++) {
        if (b[r][c]) {
          const ny = s.blokY+r, nx = s.blokX+c;
          if (ny>=0) s.papan[ny][nx] = s.tipe;
        }
      }
      bunyi("jatuh");

      // Cek baris penuh - DI SINI BOOM-NYA
      let hapus = 0;
      const papanBaru: any[] = [];
      for (let r=0; r<ROWS; r++) {
        if (s.papan[r].every((v:any)=>v)) hapus++;
        else papanBaru.push(s.papan[r]);
      }
      if (hapus>0) {
        while (papanBaru.length < ROWS) papanBaru.unshift(Array(COLS).fill(""));
        s.papan = papanBaru;
        s.garis += hapus;
        const tambah = hapus===1?100: hapus===2?300: hapus===3?500:800;
        s.skor += tambah;
        setSkor(s.skor); setGaris(s.garis);
        const lv = Math.floor(s.garis/10)+1;
        if (lv!==s.level){ s.level=lv; setLevel(lv); setPesan("LEVEL "+lv+"! Makin cepat!"); }
        // BOOM - 1 baris boom kecil, 2+ baris boom besar
        if (hapus>=2) { bunyi("boomBesar"); setPesan("BOOM BESAR! 💥 "+hapus+" baris! +"+tambah); }
        else { bunyi("boom"); setPesan("BOOM! 💥 1 baris penuh! +100"); }
      }

      // Blok baru
      const nb = acakBlok();
      s.blok = nb.bentuk; s.tipe = nb.tipe; s.blokX = 3; s.blokY = 0;
      if (nabrak(s.blok, s.blokX, s.blokY)) {
        s.mulai = false; setMulai(false); setKalah(true);
        setPesan("GAME OVER! 😿 Skor: "+s.skor);
        bunyi("kalah");
      }
    };

    const gerak = (dx: number) => {
      const s = S.current; if (!s.mulai) return;
      if (!nabrak(s.blok, s.blokX+dx, s.blokY)) { s.blokX+=dx; bunyi("gerak"); }
    };
    const putar = () => {
      const s = S.current; if (!s.mulai) return;
      const b = s.blok;
      const putarB = b[0].map((_:any, i:number)=> b.map((row:any)=>row[i]).reverse());
      if (!nabrak(putarB, s.blokX, s.blokY)) { s.blok = putarB; bunyi("putar"); }
    };
    const turun1 = () => {
      const s = S.current; if (!s.mulai) return;
      if (!nabrak(s.blok, s.blokX, s.blokY+1)) s.blokY++;
      else kunciBlok();
    };
    const jatuhLangsung = () => {
      const s = S.current; if (!s.mulai) return;
      while (!nabrak(s.blok, s.blokX, s.blokY+1)) s.blokY++;
      kunciBlok();
      bunyi("jatuh");
    };

    (window as any).t_kiri = () => gerak(-1);
    (window as any).t_kanan = () => gerak(1);
    (window as any).t_putar = putar;
    (window as any).t_turun = turun1;
    (window as any).t_jatuh = jatuhLangsung;
    (window as any).t_mulai = mulaiMain;

    let anim: number;
    const loop = () => {
      anim = requestAnimationFrame(loop);
      const s = S.current;
      ctx.fillStyle = "#0f172a"; ctx.fillRect(0,0,300,600);
      // Grid
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      for(let i=0;i<=COLS;i++){ ctx.beginPath(); ctx.moveTo(i*BS,0); ctx.lineTo(i*BS,600); ctx.stroke(); }
      for(let i=0;i<=ROWS;i++){ ctx.beginPath(); ctx.moveTo(0,i*BS); ctx.lineTo(300,i*BS); ctx.stroke(); }
      // Papan
      for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++){
        if(s.papan[r][c]){
          ctx.fillStyle = WARNA[s.papan[r][c]];
          ctx.fillRect(c*BS+1, r*BS+1, BS-2, BS-2);
          ctx.fillStyle = "rgba(255,255,255,0.4)";
          ctx.fillRect(c*BS+3, r*BS+3, BS-6, 6);
        }
      }
      // Blok jalan
      if(s.blok && s.mulai){
        s.frame++;
        const kecepatan = Math.max(8, 50 - (s.level-1)*6);
        const cepat = s.jatuhCepat ? 3 : kecepatan;
        if(s.frame % cepat === 0) turun1();
        for(let r=0;r<s.blok.length;r++) for(let c=0;c<s.blok[r].length;c++){
          if(s.blok[r][c]){
            const x = (s.blokX+c)*BS, y = (s.blokY+r)*BS;
            ctx.fillStyle = WARNA[s.tipe];
            ctx.fillRect(x+1,y+1,BS-2,BS-2);
            ctx.fillStyle = "rgba(255,255,255,0.5)";
            ctx.fillRect(x+3,y+3,BS-6,6);
          }
        }
      }
      if(!s.mulai && !s.papan.length) {
        ctx.fillStyle = "white"; ctx.font = "bold 20px Arial"; ctx.textAlign = "center";
        ctx.fillText("TARNA AI TETRIS", 150, 280);
        ctx.font = "14px Arial"; ctx.fillText("Pencet MULAI MAIN!", 150, 310);
      }
    };
    loop();
    return ()=> cancelAnimationFrame(anim);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center p-4">
      <div className="w-full max-w-[360px] flex justify-between mb-2">
        <a href="/" className="bg-white text-black px-4 py-2 rounded-full font-bold text-sm">← Balik ke Tarna</a>
        <span className="bg-green-600 px-3 py-2 rounded-full text-xs font-bold">TETRIS • Ada Suara BOOM</span>
      </div>
      <h1 className="text-2xl font-black">🎮 TETRIS TARNA AI</h1>
      <p className="text-xs text-white/70">Susun 1 baris penuh = BOOM! 💥</p>
      <div className="flex gap-2 my-2">
        <div className="bg-white text-black px-3 py-1 rounded-full font-bold text-sm">Skor: {skor}</div>
        <div className="bg-yellow-400 text-black px-3 py-1 rounded-full font-bold text-sm">LEVEL {level}</div>
        <div className="bg-green-500 px-3 py-1 rounded-full font-bold text-sm">Garis: {garis}</div>
      </div>
      <p className="text-yellow-300 text-xs font-bold h-4 text-center">{pesan}</p>
      <canvas ref={canvasRef} className="rounded-2xl overflow-hidden border-4 border-white w-[300px] h-[600px] max-h-[60vh] object-contain bg-slate-900" />
      {!mulai && !kalah && (
        <button onClick={mulaiMain} className="mt-3 bg-green-500 text-white px-8 py-3 rounded-full font-black">MULAI MAIN</button>
      )}
      {kalah && (
        <div className="mt-3 bg-red-500 p-4 rounded-2xl text-center w-[360px]">
          <p className="font-black text-xl">GAME OVER! 😿</p>
          <p className="text-sm">Skor Akhir: {skor} | Garis: {garis}</p>
          <button onClick={mulaiMain} className="mt-2 bg-white text-black px-6 py-2 rounded-full font-black">MAIN LAGI</button>
          <a href="/" className="block mt-2 bg-black text-white px-6 py-2 rounded-full font-bold text-sm">Balik ke Tarna AI</a>
        </div>
      )}
      <div className="mt-3 w-[360px] max-w-full">
        <div className="flex justify-between items-end">
          <div className="flex gap-2">
            <button onPointerDown={() => (window as any).t_kiri()} className="w-[64px] h-[64px] rounded-full bg-white/25 border-2 border-white/60 text-white text-3xl font-black">←</button>
            <button onPointerDown={() => (window as any).t_kanan()} className="w-[64px] h-[64px] rounded-full bg-white/25 border-2 border-white/60 text-white text-3xl font-black">→</button>
          </div>
          <div className="flex gap-2">
            <button onPointerDown={() => (window as any).t_putar()} className="w-[64px] h-[64px] rounded-xl bg-white/25 border-2 border-white/60 text-white flex flex-col items-center justify-center"><span>🔄</span><span className="text-[10px] font-black">PUTAR</span></button>
            <button onPointerDown={() => (window as any).t_turun()} className="w-[64px] h-[64px] rounded-xl bg-yellow-500/70 border-2 border-white/60 text-white flex flex-col items-center justify-center"><span>⬇️</span><span className="text-[10px] font-black">TURUN</span></button>
            <button onPointerDown={() => (window as any).t_jatuh()} className="w-[64px] h-[64px] rounded-xl bg-red-500/70 border-2 border-white/60 text-white flex flex-col items-center justify-center"><span>💥</span><span className="text-[10px] font-black">JATUH</span></button>
          </div>
        </div>
      </div>
      <p className="text-white/60 text-xs mt-2 text-center">1 baris = +100 + BOOM 💥<br/>2 baris = +300 + BOOM BESAR 💥💥<br/>3 baris = +500 | 4 baris = +800 TETRIS!</p>
    </div>
  );
}
