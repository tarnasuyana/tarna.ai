  // === SUARA DIPERBAIKI - 1 MESIN SUARA SAJA, BIAR TIDAK PATAH-PATAH ===
  const audioRef = useRef<any>(null);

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

      // Fungsi kecil buat bikin bunyi halus, tidak kresek
      const main = (freqAwal: number, freqAkhir: number, durasi: number, jenis: any, volume: number) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g); g.connect(master);
        o.type = jenis;
        o.frequency.setValueAtTime(freqAwal, sekarang);
        o.frequency.exponentialRampToValueAtTime(Math.max(1, freqAkhir), sekarang + durasi);
        // Volume naik halus, turun halus - ini yang bikin tidak patah
        g.gain.setValueAtTime(0.0001, sekarang);
        g.gain.exponentialRampToValueAtTime(volume, sekarang + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, sekarang + durasi);
        o.start(sekarang);
        o.stop(sekarang + durasi + 0.05);
      };

      if (tipe === "tembak") {
        main(900, 300, 0.12, "square", 0.3);
      }
      if (tipe === "kena") {
        main(400, 150, 0.18, "sawtooth", 0.3);
      }
      if (tipe === "boom") {
        main(120, 40, 0.45, "sine", 0.6);
      }
      if (tipe === "loncat") {
        main(400, 900, 0.18, "sine", 0.3);
      }
      if (tipe === "kalah") {
        main(250, 70, 0.5, "sawtooth", 0.3);
      }
      if (tipe === "menang") {
        // Menang - 4 nada, tapi pakai 1 mesin, tidak bikin 4 mesin
        [523, 659, 784, 1046].forEach((f, i) => {
          const t = sekarang + i * 0.14;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.connect(g); g.connect(master);
          o.type = "sine";
          o.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.35, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
          o.start(t);
          o.stop(t + 0.35);
        });
      }
    } catch (e) { }
  };
