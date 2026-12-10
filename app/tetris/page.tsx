"use client";
import { useEffect, useState, useCallback } from "react";

const COLS = 10;
const ROWS = 20;
const SHAPES: any = {
  I: [[1,1,1,1]],
  J: [[1,0,0],[1,1,1]],
  L: [[0,0,1],[1,1,1]],
  O: [[1,1],[1,1]],
  S: [[0,1,1],[1,1,0]],
  T: [[0,1,0],[1,1,1]],
  Z: [[1,1,0],[0,1,1]],
};
const COLORS: any = {
  I: "bg-cyan-400",
  J: "bg-blue-500",
  L: "bg-orange-500",
  O: "bg-yellow-400",
  S: "bg-green-500",
  T: "bg-purple-500",
  Z: "bg-red-500",
};
const KEYS = Object.keys(SHAPES);
const randomPiece = () => {
  const type = KEYS[Math.floor(Math.random() * KEYS.length)];
  return { type, shape: SHAPES[type], x: 3, y: 0 };
};

export default function TetrisPage() {
  const [board, setBoard] = useState<any[][]>(Array.from({length: ROWS}, () => Array(COLS).fill(null)));
  const [piece, setPiece] = useState(randomPiece);
  const [next, setNext] = useState(randomPiece);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [playing, setPlaying] = useState(false);

  const collide = (p: any, b: any, dx=0, dy=0) => {
    for(let y=0; y<p.shape.length; y++) for(let x=0; x<p.shape[y].length; x++) {
      if(p.shape[y][x]) {
        const nx = p.x + x + dx, ny = p.y + y + dy;
        if(nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if(ny >= 0 && b[ny][nx]) return true;
      }
    }
    return false;
  };

  const lockPiece = useCallback((currPiece: any, currBoard: any) => {
    const newBoard = currBoard.map((r:any)=>[...r]);
    currPiece.shape.forEach((row:any, y:number) => row.forEach((v:any, x:number) => {
      if(v) {
        const ny = currPiece.y + y, nx = currPiece.x + x;
        if(ny >= 0) newBoard[ny][nx] = currPiece.type;
      }
    }));
    // Hapus baris penuh
    let cleared = 0;
    const filtered = newBoard.filter((row:any) => {
      if(row.every((c:any)=>c)) { cleared++; return false; }
      return true;
    });
    while(filtered.length < ROWS) filtered.unshift(Array(COLS).fill(null));
    if(cleared) setScore(s => s + cleared * 100);
    const newPiece = next;
    const newNext = randomPiece();
    if(collide(newPiece, filtered)) { setGameOver(true); setPlaying(false); }
    setBoard(filtered);
    setPiece(newPiece);
    setNext(newNext);
  }, [next]);

  const move = useCallback((dx:number, dy:number) => {
    if(gameOver || !playing) return;
    if(!collide(piece, board, dx, dy)) setPiece((p:any)=>({...p, x: p.x+dx, y: p.y+dy}));
    else if(dy===1) lockPiece(piece, board);
  }, [piece, board, playing, gameOver, lockPiece]);

  const rotate = () => {
    if(!playing) return;
    const rotated = piece.shape[0].map((_:any, i:number)=> piece.shape.map((r:any)=>r[i]).reverse());
    const np = {...piece, shape: rotated};
    if(!collide(np, board)) setPiece(np);
  };

  useEffect(()=>{
    if(!playing) return;
    const t = setInterval(()=> move(0,1), 600);
    return ()=> clearInterval(t);
  }, [move, playing]);

  useEffect(()=>{
    const onKey = (e:any) => {
      if(e.key==="ArrowLeft") move(-1,0);
      if(e.key==="ArrowRight") move(1,0);
      if(e.key==="ArrowDown") move(0,1);
      if(e.key==="ArrowUp") rotate();
      if(e.key===" ") { e.preventDefault(); while(!collide(piece, board, 0, 1)) setPiece((p:any)=>({...p, y: p.y+1})); }
    };
    window.addEventListener("keydown", onKey);
    return ()=> window.removeEventListener("keydown", onKey);
  });

  const displayBoard = board.map(r=>[...r]);
  piece.shape.forEach((row:any,y:number)=> row.forEach((v:any,x:number)=>{
    if(v) {
      const ny = piece.y+y, nx = piece.x+x;
      if(ny>=0 && ny<ROWS && nx>=0 && nx<COLS) displayBoard[ny][nx]=piece.type;
    }
  }));

  const start = () => {
    setBoard(Array.from({length: ROWS}, ()=> Array(COLS).fill(null)));
    setScore(0); setGameOver(false); setPlaying(true);
    setPiece(randomPiece()); setNext(randomPiece());
  };

  return (
    <div className="min-h-screen bg-[#0f0f1a] text-white flex flex-col items-center p-4">
      <h1 className="text-3xl font-bold mb-1">🎮 TETRIS - TARNA AI</h1>
      <p className="text-white/60 mb-4">Main sambil nunggu Tarna mikir</p>
      <div className="flex gap-4 items-start">
        <div className="grid gap-[2px] bg-white/10 p-2 rounded-xl" style={{gridTemplateColumns:`repeat(${COLS}, 22px)`}}>
          {displayBoard.flat().map((c:any,i:number)=>(
            <div key={i} className={`w-[22px] h-[22px] rounded-[4px] ${c ? COLORS[c] : "bg-white/5"}`} />
          ))}
        </div>
        <div className="flex flex-col gap-3 w-[130px]">
          <div className="bg-white/10 p-3 rounded-xl">
            <p className="text-xs text-white/60">SKOR</p>
            <p className="text-2xl font-bold">{score}</p>
          </div>
          <div className="bg-white/10 p-3 rounded-xl">
            <p className="text-xs text-white/60 mb-2">BERIKUTNYA</p>
            <div className="grid gap-[2px]" style={{gridTemplateColumns:`repeat(${next.shape[0].length}, 18px)`}}>
              {next.shape.flat().map((v:any,i:number)=>(
                <div key={i} className={`w-[18px] h-[18px] rounded-[3px] ${v ? COLORS[next.type] : "bg-transparent"}`} />
              ))}
            </div>
          </div>
          {!playing && (
            <button onClick={start} className="bg-gradient-to-r from-pink-500 via-yellow-400 to-cyan-400 text-black font-bold py-2 rounded-xl">
              {gameOver ? "MAIN LAGI" : "MULAI MAIN"}
            </button>
          )}
          {gameOver && <p className="text-center text-red-400 font-bold">GAME OVER!</p>}
          <div className="text-xs text-white/60 leading-5">
            <p>← → : Geser</p>
            <p>↓ : Turun</p>
            <p>↑ : Putar</p>
            <p>Spasi : Jatuh</p>
          </div>
        </div>
      </div>
      <div className="flex gap-2 mt-4 md:hidden">
        <button onClick={()=>move(-1,0)} className="bg-white/20 px-4 py-3 rounded-xl">←</button>
        <button onClick={()=>move(1,0)} className="bg-white/20 px-4 py-3 rounded-xl">→</button>
        <button onClick={rotate} className="bg-white/20 px-4 py-3 rounded-xl">↻</button>
        <button onClick={()=>move(0,1)} className="bg-white/20 px-4 py-3 rounded-xl">↓</button>
      </div>
      <a href="/" className="mt-6 text-white/60 underline">← Balik ke Tarna AI</a>
    </div>
  );
}
