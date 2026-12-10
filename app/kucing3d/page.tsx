"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

// Buat gambar dari emoji, jadi kelihatan lucu, bukan kotak
function buatGambarEmoji(emoji: string, warnaBg = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = warnaBg;
  ctx.beginPath(); ctx.arc(64, 64, 62, 0, Math.PI * 2); ctx.fill();
  ctx.font = "90px Arial";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(emoji, 64, 70);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export default function Kucing3D() {
  const mountRef = useRef<any>(null);
  const [skor, setSkor] = useState(0);
  const [nyawa, setNyawa] = useState(3);
  const [mulai, setMulai] = useState(false);
  const [pesan, setPesan] = useState("Pencet MULAI MAIN! Musuh dari kanan!");
  const S = useRef({ mulai: false, skor: 0, nyawa: 3, kucingX: -4, peluru: [] as any[], musuh: [] as any[], granat: [] as any[], kiri: false, kanan: false, lompat: 0 });

  const mulaiMain = () => {
    S.current.mulai = true; S.current.skor = 0; S.current.nyawa = 3; S.current.kucingX = -4;
    S.current.peluru = []; S.current.musuh = []; S.current.granat = [];
    setSkor(0); setNyawa(3); setMulai(true); setPesan("Tembak ke kanan! Musuh dari kanan!");
  };

  useEffect(() => {
    if (!mountRef.current) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);

    const camera = new THREE.PerspectiveCamera(50, 360 / 400, 0.1, 100);
    camera.position.set(0, 3.5, 11);
    camera.lookAt(0, 1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(360, 400);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const light = new THREE.DirectionalLight(0xffffff, 1.2);
    light.position.set(5, 10, 8);
    scene.add(light);

    // Tanah 3D - hijau, ada rumput gambar
    const tanah = new THREE.Mesh(
      new THREE.BoxGeometry(30, 1, 6),
      new THREE.MeshLambertMaterial({ color: 0x4ade80 })
    );
    tanah.position.set(0, -0.5, 0);
    scene.add(tanah);
    // Garis jalan
    for (let i = -12; i < 12; i += 2) {
      const bunga = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), new THREE.MeshLambertMaterial({ color: i % 4 === 0 ? 0xf472b6 : 0xfacc15 }));
      bunga.position.set(i, 0.1, 1.5);
      scene.add(bunga);
    }

    // KUCING 3D - PAKAI GAMBAR, BUKAN KOTAK
    const texKucing = buatGambarEmoji("🐱", "#ffedd5");
    const kucingMat = new THREE.SpriteMaterial({ map: texKucing, transparent: true });
    const kucing = new THREE.Sprite(kucingMat);
    kucing.scale.set(2, 2, 1);
    kucing.position.set(-4, 1.2, 0);
    scene.add(kucing);

    // Bayangan kucing - biar kelihatan 3D
    const bayangan = new THREE.Mesh(new THREE.CircleGeometry(0.8, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2 }));
    bayangan.rotation.x = -Math.PI / 2;
    bayangan.position.set(-4, 0.05, 0);
    scene.add(bayangan);

    // Tulisan TARNA AI di atas kucing - pakai sprite teks
    const canvasBadge = document.createElement("canvas");
    canvasBadge.width = 256; canvasBadge.height = 64;
    const ctxB = canvasBadge.getContext("2d")!;
    ctxB.fillStyle = "#7c3aed"; ctxB.fillRect(0, 0, 256, 64);
    ctxB.fillStyle = "white"; ctxB.font = "bold 32px Arial"; ctxB.textAlign = "center"; ctxB.fillText("TARNA AI", 128, 42);
    const badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvasBadge), transparent: true }));
    badge.scale.set(1.6, 0.4, 1);
    badge.position.set(-4, 2.5, 0);
    scene.add(badge);

    const buatMusuhGambar = (tipe: string) => {
      const emoji = tipe === "anjing" ? "🐶" : tipe === "tikus" ? "🐀" : "👾";
      const bg = tipe === "anjing" ? "#fef3c7" : tipe === "tikus" ? "#e5e7eb" : "#dcfce7";
      const tex = buatGambarEmoji(emoji, bg);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      s.scale.set(1.6, 1.6, 1);
      s.position.set(8, 1, 0); // Dari kanan jauh
      scene.add(s);
      return { sprite: s, tipe, hp: tipe === "anjing" ? 2 : 1, x: 8 };
    };

    const tembak = () => {
      if (!S.current.mulai) { mulaiMain(); return; }
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      p.position.set(S.current.kucingX + 0.9, 1.1, 0);
      scene.add(p);
      S.current.peluru.push({ mesh: p, x: S.current.kucingX + 0.9 });
      setPesan("DOR! 🔫");
    };
    const granat = () => {
      if (!S.current.mulai) { mulaiMain(); return; }
      const texG = buatGambarEmoji("💣", "#111111");
      const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: texG, transparent: true }));
      g.scale.set(0.9, 0.9, 1);
      g.position.set(S.current.kucingX + 0.5, 1.2, 0);
      scene.add(g);
      S.current.granat.push({ sprite: g, x: S.current.kucingX + 0.5, y: 1.2, vy: 0.18 });
      setPesan("GRANAT! 💣");
    };
    const loncat = () => {
      if (!S.current.mulai) { mulaiMain(); return; }
      if (S.current.lompat === 0) S.current.lompat = 1;
    };

    (window as any).k3_tembak = tembak;
    (window as any).k3_granat = granat;
    (window as any).k3_loncat = loncat;
    (window as any).k3_kiri = (v: boolean) => S.current.kiri = v;
    (window as any).k3_kanan = (v: boolean) => S.current.kanan = v;

    let frame = 0;
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      frame++;
      const s = S.current;
      if (s.mulai) {
        if (s.kiri) s.kucingX = Math.max(-5, s.kucingX - 0.12);
        if (s.kanan) s.kucingX = Math.min(5, s.kucingX + 0.12);
        kucing.position.x = s.kucingX;
        badge.position.x = s.kucingX;
        bayangan.position.x = s.kucingX;

        // Lompat - kucing naik turun
        if (s.lompat === 1) { kucing.position.y += 0.18; badge.position.y += 0.18; if (kucing.position.y > 3) s.lompat = 2; }
        if (s.lompat === 2) { kucing.position.y -= 0.15; badge.position.y -= 0.15; if (kucing.position.y <= 1.2) { kucing.position.y = 1.2; badge.position.y = 2.5; s.lompat = 0; } }

        // Kucing goyang dikit biar hidup
        kucing.scale.set(2 + Math.sin(frame * 0.15) * 0.05, 2 + Math.sin(frame * 0.15) * 0.05, 1);

        if (frame % 110 === 0) {
          const tipe = Math.random() > 0.6 ? "anjing" : Math.random() > 0.8 ? "monster" : "tikus";
          s.musuh.push(buatMusuhGambar(tipe));
        }

        s.musuh.forEach((m: any) => {
          m.x -= 0.05;
          m.sprite.position.x = m.x;
          // Goyang musuh biar hidup
          m.sprite.position.y = 1 + Math.sin(frame * 0.2 + m.x) * 0.1;
          s.peluru.forEach((p: any) => {
            if (Math.abs(p.x - m.x) < 0.8) {
              m.hp -= 1; p.mati = true;
              if (m.hp <= 0) {
                scene.remove(m.sprite);
                s.skor += m.tipe === "anjing" ? 20 : 10;
                setSkor(s.skor);
                setPesan(m.tipe === "anjing" ? "Anjing kena! +20 🐶" : "Tikus kena! +10 🐀");
              }
            }
          });
          if (Math.abs(m.x - s.kucingX) < 0.8 && kucing.position.y < 1.8) {
            scene.remove(m.sprite); m.hp = 0;
            s.nyawa -= 1; setNyawa(s.nyawa); setPesan("Aduh kena! ❤️ -1");
            if (s.nyawa <= 0) { s.mulai = false; setMulai(false); setPesan("Kalah! 😿 Pencet MAIN LAGI"); }
          }
        });
        s.musuh = s.musuh.filter((m: any) => m.hp > 0 && m.x > -7);

        s.peluru.forEach((p: any) => { p.x += 0.35; p.mesh.position.x = p.x; });
        s.peluru.forEach((p: any) => { if (p.mati) scene.remove(p.mesh); });
        s.peluru = s.peluru.filter((p: any) => !p.mati && p.x < 9);

        s.granat.forEach((g: any) => {
          g.x += 0.18; g.vy -= 0.02; g.y += g.vy;
          g.sprite.position.set(g.x, Math.max(0.5, g.y), 0);
          if (g.y <= 0.5) {
            // Ledakan gambar
            const texBoom = buatGambarEmoji("💥", "#fef08a");
            const boom = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBoom, transparent: true }));
            boom.scale.set(2.5, 2.5, 1);
            boom.position.set(g.x, 1, 0);
            scene.add(boom);
            setTimeout(() => scene.remove(boom), 400);
            setPesan("BOOM! 💥 Semua kena!");
            s.musuh = s.musuh.filter((m: any) => {
              if (Math.abs(m.x - g.x) < 1.8) { scene.remove(m.sprite); s.skor += 20; setSkor(s.skor); return false; }
              return true;
            });
            scene.remove(g.sprite);
            g.mati = true;
          }
        });
        s.granat = s.granat.filter((g: any) => !g.mati);
      }
      renderer.render(scene, camera);
    };
    animate();
    return () => { cancelAnimationFrame(animId); mountRef.current?.removeChild(renderer.domElement); };
  }, []);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center p-4">
      <div className="w-full max-w-[360px] flex justify-between mb-2">
        <a href="/" className="bg-white text-black px-4 py-2 rounded-full font-bold text-sm">← Balik ke Tarna</a>
        <span className="bg-purple-600 px-3 py-2 rounded-full text-xs font-bold">3D • Gambar Asli</span>
      </div>
      <h1 className="text-2xl font-black">🐱 KUCING TARNA AI - 3D</h1>
      <p className="text-xs text-white/70">Musuh dari KANAN → Tembak ke KANAN</p>
      <div className="flex gap-2 my-2">
        <div className="bg-white text-black px-3 py-1 rounded-full font-bold text-sm">Skor: {skor}</div>
        <div className="bg-red-500 px-3 py-1 rounded-full font-bold text-sm">❤️ {nyawa}</div>
      </div>
      <p className="text-yellow-300 text-xs font-bold h-4">{pesan}</p>
      <div ref={mountRef} className="rounded-2xl overflow-hidden border-4 border-white w-[360px] h-[400px]" />
      {!mulai && (
        <button onClick={mulaiMain} className="mt-3 bg-yellow-400 text-black px-8 py-3 rounded-full font-black">MULAI MAIN</button>
      )}
      <div className="mt-3 w-[360px] max-w-full">
        <div className="flex justify-between items-end">
          <div className="flex gap-2">
            <button onPointerDown={() => (window as any).k3_kiri(true)} onPointerUp={() => (window as any).k3_kiri(false)} onPointerLeave={() => (window as any).k3_kiri(false)} className="w-[64px] h-[64px] rounded-full bg-white/25 border-2 border-white/60 text-white text-3xl font-black">←</button>
            <button onPointerDown={() => (window as any).k3_kanan(true)} onPointerUp={() => (window as any).k3_kanan(false)} onPointerLeave={() => (window as any).k3_kanan(false)} className="w-[64px] h-[64px] rounded-full bg-white/25 border-2 border-white/60 text-white text-3xl font-black">→</button>
          </div>
          <div className="flex gap-2">
            <button onPointerDown={() => (window as any).k3_loncat()} className="w-[68px] h-[64px] rounded-xl bg-white/25 border-2 border-white/60 text-white flex flex-col items-center justify-center"><span>⬆️</span><span className="text-[10px] font-black">JUMP</span></button>
            <button onPointerDown={() => (window as any).k3_tembak()} className="w-[68px] h-[64px] rounded-xl bg-red-500/70 border-2 border-white/60 text-white flex flex-col items-center justify-center"><span>🎯</span><span className="text-[10px] font-black">SHOOT</span></button>
            <button onPointerDown={() => (window as any).k3_granat()} className="w-[68px] h-[64px] rounded-xl bg-black/60 border-2 border-white/60 text-white flex flex-col items-center justify-center"><span>💣</span><span className="text-[10px] font-black">GRENADE</span></button>
          </div>
        </div>
      </div>
      <p className="text-white/60 text-xs mt-2 text-center">3D pakai gambar, bukan kotak lagi.<br/>Kucing, tikus, anjing sekarang gambar lucu di dunia 3D.</p>
    </div>
  );
}
