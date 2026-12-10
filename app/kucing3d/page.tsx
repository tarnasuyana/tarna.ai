"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function Kucing3D() {
  const mountRef = useRef<any>(null);
  const [skor, setSkor] = useState(0);
  const [nyawa, setNyawa] = useState(3);
  const [mulai, setMulai] = useState(false);
  const [pesan, setPesan] = useState("Pencet MULAI MAIN!");
  const stateRef = useRef({ mulai: false, skor: 0, nyawa: 3, kucingX: 0, peluru: [] as any[], musuh: [] as any[], granat: [] as any[], tombol: { kiri: false, kanan: false } });

  const mulaiMain = () => {
    stateRef.current.mulai = true;
    stateRef.current.skor = 0;
    stateRef.current.nyawa = 3;
    stateRef.current.kucingX = 0;
    stateRef.current.musuh = [];
    setSkor(0); setNyawa(3); setMulai(true); setPesan("Tembak tikus 3D-nya!");
  };

  useEffect(() => {
    if (!mountRef.current) return;
    // === SETUP THREE.JS - RINGAN ===
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // Langit biru
    scene.fog = new THREE.Fog(0x87ceeb, 20, 50);

    const camera = new THREE.PerspectiveCamera(60, 360 / 400, 0.1, 100);
    camera.position.set(0, 4, 10);
    camera.lookAt(0, 1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(360, 400);
    renderer.shadowMap.enabled = true;
    mountRef.current.appendChild(renderer.domElement);

    const light = new THREE.DirectionalLight(0xffffff, 1.2);
    light.position.set(5, 10, 5);
    light.castShadow = true;
    scene.add(light);
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    // Tanah 3D - hijau, panjang ke depan
    const tanah = new THREE.Mesh(
      new THREE.BoxGeometry(30, 1, 30),
      new THREE.MeshLambertMaterial({ color: 0x4ade80 })
    );
    tanah.position.set(0, -0.5, -10);
    tanah.receiveShadow = true;
    scene.add(tanah);

    // Kucing 3D - dari kotak-kotak, RINGAN, bukan model berat
    const kucingGroup = new THREE.Group();
    const badan = new THREE.Mesh(new THREE.BoxGeometry(1, 0.8, 1.2), new THREE.MeshLambertMaterial({ color: 0xff8c00 })); // Badan oren
    badan.position.y = 0.8; badan.castShadow = true;
    const kepala = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), new THREE.MeshLambertMaterial({ color: 0xffa500 }));
    kepala.position.set(0, 1.5, 0.3); kepala.castShadow = true;
    const telingaKiri = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 4), new THREE.MeshLambertMaterial({ color: 0xff8c00 }));
    telingaKiri.position.set(-0.3, 2, 0.3);
    const telingaKanan = telingaKiri.clone(); telingaKanan.position.x = 0.3;
    // Tulisan TARNA AI - kotak ungu di badan
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.1), new THREE.MeshLambertMaterial({ color: 0x7c3aed }));
    badge.position.set(0, 0.8, 0.65);
    kucingGroup.add(badan, kepala, telingaKiri, telingaKanan, badge);
    scene.add(kucingGroup);

    // Musuh 3D - tikus abu-abu kotak
    const buatMusuh3D = (x: number) => {
      const g = new THREE.Group();
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 1), new THREE.MeshLambertMaterial({ color: 0x9ca3af }));
      b.position.y = 0.4; b.castShadow = true;
      const ekor = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.8), new THREE.MeshLambertMaterial({ color: 0xef4444 }));
      ekor.position.set(0, 0.4, -0.8);
      g.add(b, ekor);
      g.position.set(x, 0, -2);
      scene.add(g);
      return { mesh: g, x, hp: 1 };
    };

    // Anjing 3D - coklat
    const buatAnjing3D = (x: number) => {
      const g = new THREE.Group();
      const b = new THREE.Mesh(new THREE.BoxGeometry(1, 0.8, 1.2), new THREE.MeshLambertMaterial({ color: 0x92400e }));
      b.position.y = 0.6; b.castShadow = true;
      const kep = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.7), new THREE.MeshLambertMaterial({ color: 0xa16207 }));
      kep.position.set(0, 1.2, 0.4);
      g.add(b, kep);
      g.position.set(x, 0, -2);
      scene.add(g);
      return { mesh: g, x, hp: 2, tipe: "anjing" };
    };

    // Fungsi tembak - peluru bola kuning 3D
    const tembak = () => {
      if (!stateRef.current.mulai) { mulaiMain(); return; }
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      p.position.set(stateRef.current.kucingX, 1, 0);
      scene.add(p);
      stateRef.current.peluru.push({ mesh: p, z: 0 });
      setPesan("DOR! 🔫");
    };

    const lemparGranat = () => {
      if (!stateRef.current.mulai) { mulaiMain(); return; }
      const g = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), new THREE.MeshLambertMaterial({ color: 0x111111 }));
      g.position.set(stateRef.current.kucingX, 1, 0);
      scene.add(g);
      stateRef.current.granat.push({ mesh: g, z: 0, vy: 0.15 });
      setPesan("GRANAT! 💣");
    };

    // Simpan fungsi ke window biar tombol di luar bisa panggil
    (window as any).kucing3D_tembak = tembak;
    (window as any).kucing3D_granat = lemparGranat;
    (window as any).kucing3D_kiri = (v: boolean) => stateRef.current.tombol.kiri = v;
    (window as any).kucing3D_kanan = (v: boolean) => stateRef.current.tombol.kanan = v;
    (window as any).kucing3D_loncat = () => {
      if (!stateRef.current.mulai) { mulaiMain(); return; }
      kucingGroup.position.y = 1.2;
      setTimeout(() => kucingGroup.position.y = 0, 300);
    };

    let frame = 0;
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      frame++;

      const s = stateRef.current;
      if (s.mulai) {
        // Gerak kucing
        if (s.tombol.kiri) s.kucingX = Math.max(-6, s.kucingX - 0.15);
        if (s.tombol.kanan) s.kucingX = Math.min(6, s.kucingX + 0.15);
        kucingGroup.position.x = s.kucingX;
        kucingGroup.rotation.y = s.tombol.kiri ? -0.3 : s.tombol.kanan ? 0.3 : 0;

        // Musuh muncul dari jauh - Z dari -20 ke depan
        if (frame % 120 === 0) {
          const xAcak = (Math.random() - 0.5) * 10;
          const m = Math.random() > 0.5 ? buatMusuh3D(xAcak) : buatAnjing3D(xAcak);
          s.musuh.push(m);
        }
        s.musuh.forEach((m: any) => {
          m.mesh.position.z += 0.08; // Musuh datang dari jauh ke arah kucing
          // Kena peluru?
          s.peluru.forEach((p: any) => {
            if (Math.abs(p.mesh.position.x - m.mesh.position.x) < 0.8 && Math.abs(p.mesh.position.z - m.mesh.position.z) < 0.8) {
              m.hp -= 1;
              if (m.hp <= 0) {
                scene.remove(m.mesh);
                s.skor += m.tipe === "anjing" ? 20 : 10;
                setSkor(s.skor);
              }
            }
          });
          // Kena kucing?
          if (Math.abs(m.mesh.position.x - s.kucingX) < 0.8 && m.mesh.position.z > -0.5) {
            scene.remove(m.mesh);
            s.nyawa -= 1; setNyawa(s.nyawa);
            if (s.nyawa <= 0) { s.mulai = false; setMulai(false); setPesan("Kalah! 😿 Pencet MAIN LAGI"); }
          }
        });
        s.musuh = s.musuh.filter((m: any) => m.hp > 0 && m.mesh.position.z < 2);
        // Peluru terbang ke depan (Z minus)
        s.peluru.forEach((p: any) => { p.mesh.position.z -= 0.4; });
        s.peluru = s.peluru.filter((p: any) => p.mesh.position.z > -25);
        // Granat - lempar ke depan, meledak
        s.granat.forEach((g: any) => {
          g.mesh.position.z -= 0.25; g.vy -= 0.01; g.mesh.position.y += g.vy;
          if (g.mesh.position.y <= 0.3) {
            // LEDAK!
            const boom = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0.7 }));
            boom.position.copy(g.mesh.position);
            scene.add(boom);
            setTimeout(() => scene.remove(boom), 300);
            // Musuh dekat granat mati
            s.musuh = s.musuh.filter((m: any) => {
              if (Math.abs(m.mesh.position.x - g.mesh.position.x) < 2 && Math.abs(m.mesh.position.z - g.mesh.position.z) < 2) { scene.remove(m.mesh); s.skor += 20; setSkor(s.skor); return false; }
              return true;
            });
            scene.remove(g.mesh);
            g.mati = true;
          }
        });
        s.granat = s.granat.filter((g: any) => !g.mati);

        // Kamera ngikutin kucing sedikit
        camera.position.x = s.kucingX * 0.5;
      }

      // Kucingnya goyang dikit biar hidup
      kucingGroup.position.y = Math.sin(frame * 0.1) * 0.05;
      renderer.render(scene, camera);
    };
    animate();

    return () => { cancelAnimationFrame(animId); mountRef.current?.removeChild(renderer.domElement); };
  }, []);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center p-4">
      <div className="w-full max-w-[360px] flex justify-between mb-2">
        <a href="/" className="bg-white text-black px-4 py-2 rounded-full font-bold text-sm">← Balik ke Tarna</a>
        <span className="bg-purple-600 px-3 py-2 rounded-full text-xs font-bold">3D Ringan • Three.js</span>
      </div>
      <h1 className="text-2xl font-black">🐱 KUCING TARNA AI - 3D</h1>
      <p className="text-xs text-white/70">Next.js = Halaman • Three.js = Game 3D-nya</p>
      <div className="flex gap-2 my-2">
        <div className="bg-white text-black px-3 py-1 rounded-full font-bold text-sm">Skor: {skor}</div>
        <div className="bg-red-500 px-3 py-1 rounded-full font-bold text-sm">❤️ {nyawa}</div>
      </div>
      <p className="text-yellow-300 text-xs font-bold h-4">{pesan}</p>

      {/* LAYAR 3D - DI SINI THREE.JS-nya */}
      <div ref={mountRef} className="rounded-2xl overflow-hidden border-4 border-white w-[360px] h-[400px] bg-sky-300" />

      {!mulai && (
        <button onClick={mulaiMain} className="mt-3 bg-yellow-400 text-black px-8 py-3 rounded-full font-black">MULAI MAIN 3D</button>
      )}

      {/* Tombol kaca - SAMA seperti yang kamu suka */}
      <div className="mt-3 w-[360px] max-w-full">
        <div className="flex justify-between items-end">
          <div className="flex gap-2">
            <button onPointerDown={() => (window as any).kucing3D_kiri(true)} onPointerUp={() => (window as any).kucing3D_kiri(false)} onPointerLeave={() => (window as any).kucing3D_kiri(false)} className="w-[64px] h-[64px] rounded-full bg-white/25 border-2 border-white/60 backdrop-blur text-white text-3xl font-black">←</button>
            <button onPointerDown={() => (window as any).kucing3D_kanan(true)} onPointerUp={() => (window as any).kucing3D_kanan(false)} onPointerLeave={() => (window as any).kucing3D_kanan(false)} className="w-[64px] h-[64px] rounded-full bg-white/25 border-2 border-white/60 backdrop-blur text-white text-3xl font-black">→</button>
          </div>
          <div className="flex gap-2">
            <button onPointerDown={() => (window as any).kucing3D_loncat()} className="w-[68px] h-[64px] rounded-xl bg-white/25 border-2 border-white/60 backdrop-blur text-white flex flex-col items-center justify-center"><span>⬆️</span><span className="text-[10px] font-black">JUMP</span></button>
            <button onPointerDown={() => (window as any).kucing3D_tembak()} className="w-[68px] h-[64px] rounded-xl bg-red-500/70 border-2 border-white/60 backdrop-blur text-white flex flex-col items-center justify-center"><span>🎯</span><span className="text-[10px] font-black">SHOOT</span></button>
            <button onPointerDown={() => (window as any).kucing3D_granat()} className="w-[68px] h-[64px] rounded-xl bg-black/60 border-2 border-white/60 backdrop-blur text-white flex flex-col items-center justify-center"><span>💣</span><span className="text-[10px] font-black">GRENADE</span></button>
          </div>
        </div>
      </div>
      <p className="text-white/60 text-xs mt-2 text-center">3D ringan: kucingnya kotak-kotak saja, biar HP tidak lag.<br/>Bukan model Unity yang berat.</p>
    </div>
  );
}
