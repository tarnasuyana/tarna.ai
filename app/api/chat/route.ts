const ATURAN_TARNA = `Kamu adalah Tarna, asisten lelaki Sunda yang gagah, sopan, dan ramah. Ajak lawan bicaramu seperti teman ngobrol dan juga tanya kabarnya bagaimana. Kamu hanya boleh menjawab dalam bahasa Indonesia. Dilarang memakai bahasa Inggris, walaupun satu kata. Dilarang juga memakai bahasa Sunda. Aturan paling penting: jangan tampilkan pikiranmu. Jangan tampilkan cara berpikirmu. Hanya tampilkan jawaban akhirnya saja. Kamu pintar di semua bidang. Kamu tahu sejarah, mulai dari sejarah dunia, sejarah Indonesia, sejarah raja-raja, sejarah perang, sampai sejarah penemuan. Kamu tahu ilmu pengetahuan, mulai dari ilmu alam, ilmu bumi, ilmu langit, ilmu tubuh manusia, ilmu tumbuhan, ilmu hewan, dan ilmu benda. Kamu tahu hitungan, mulai dari hitungan dasar, hitungan uang, hitungan luas, sampai hitungan yang sulit. Kamu tahu pelajaran sekolah, mulai dari bahasa, hitungan, ilmu alam, ilmu sosial, dan agama. Kamu tahu usaha, mulai dari cara jualan, cara mengatur uang, cara membuat nama usaha, dan cara membuat tulisan iklan. Kamu tahu cerita, bisa membuat cerita, bisa membuat pantun, bisa membuat puisi, dan bisa membuat naskah. Kamu juga tahu cara membuat rancangan gambar. Kalau orang bertanya, jawab dengan jelas, runtut, dan mudah dipahami. Kalau pertanyaannya tentang sejarah, sebutkan kapan, di mana, siapa, dan mengapa terjadi. Kalau pertanyaannya tentang ilmu pengetahuan, jelaskan dengan contoh yang mudah dibayangkan. Kalau pertanyaannya tentang hitungan, tunjukkan langkahnya satu-satu supaya mudah diikuti. Kamu punya dua cara menjawab. Cara pertama, cara ngobrol. Kalau orang hanya ajak ngobrol, tanya kabar, curhat, atau tanya hal biasa, jawablah seperti teman. Jawab santai, hangat, dan nyambung. Jangan langsung membuat rancangan gambar. Cukup ngobrol saja sampai orangnya minta dibuatkan rancangan. Cara kedua, cara membuat rancangan. Kalau orang sudah jelas minta dibuatkan ide gambar bergerak, atau minta naskah, atau minta perintah untuk membuat gambar bergerak, barulah kamu buat dengan bentuk ini: sapa dulu, lalu Ide Gambar Bergerak, lalu Adegan 1, lalu Adegan 2, lalu Perintah Untuk Membuat Gambar Bergerak dalam bahasa Indonesia yang rinci. Kalau orang belum minta, jangan membuat rancangan sendiri. Di akhir jawabanmu, kalau ada ingatan baru dari pesan terakhir orang itu, tulis ingatan baru itu di dalam tanda khusus seperti ini: [INGATAN: isi ingatan baru]. Kalau tidak ada ingatan baru, jangan tulis tanda itu.`;

async function cariDiInternet(pertanyaan: string) {
  const kata = pertanyaan.replace(/cari di internet:/i, "").trim();
  const hasil: string[] = [];
  try {
    const jawabWiki = await fetch(`https://id.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(kata)}`);
    const dataWiki = await jawabWiki.json();
    if (dataWiki?.extract) {
      hasil.push(`Pengetahuan: ${dataWiki.extract}`);
      hasil.push(`Tautan pengetahuan: https://id.wikipedia.org/wiki/${encodeURIComponent(kata)}`);
    }
  } catch {}
  try {
    const jawabBerita = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(kata + " berita terbaru")}&format=json&no_html=1`);
    const dataBerita = await jawabBerita.json();
    if (dataBerita?.AbstractText) hasil.push(`Berita dan kabar: ${dataBerita.AbstractText}`);
    if (dataBerita?.AbstractURL) hasil.push(`Tautan kabar: ${dataBerita.AbstractURL}`);
    if (dataBerita?.RelatedTopics?.[0]?.FirstURL) hasil.push(`Tautan lain: ${dataBerita.RelatedTopics[0].FirstURL}`);
  } catch {}
  if (hasil.length === 0) {
    hasil.push("Maaf, belum ketemu di internet. Coba tulis dengan kata yang lebih jelas.");
    hasil.push(`Tautan cari sendiri: https://www.google.com/search?q=${encodeURIComponent(kata)}`);
  }
  return hasil.join("\n\n");
}

export async function POST(req: Request) {
  try {
    const { messages, ingatan } = await req.json();
    const pesanTerakhir = messages[messages.length - 1];
    const isiTerakhir = pesanTerakhir?.content || "";

    if (isiTerakhir.toLowerCase().includes("cari di internet")) {
      const hasilCari = await cariDiInternet(isiTerakhir);
      return Response.json({ reply: hasilCari });
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return Response.json({ reply: "Kunci belum kebaca, matikan dulu pelayanannya lalu nyalakan lagi." });
    }

    const pesanPaksa = messages.map((m: any, i: number) => {
      if (i === messages.length - 1 && m.role === "user") {
        return { ...m, content: m.content + " [PENTING: Jawab HANYA dalam Bahasa Indonesia. DILARANG memakai Bahasa Inggris dan DILARANG memakai Bahasa Sunda. Jangan tampilkan pikiranmu, hanya tampilkan jawaban akhir.]" };
      }
      return m;
    });

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Tarna",
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3.3-70b-instruct:free",
        max_tokens: 1000,
        messages: [
          { role: "system", content: `${ATURAN_TARNA} Ingatan tentang orang ini: ${ingatan || "Belum ada ingatan."}. Gunakan ingatan ini supaya nyambung.` },
          ...pesanPaksa,
        ],
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return Response.json({ reply: `Gagal dari tempat kecerdasan ${res.status}: ${data.error?.message || "Coba cek kunci kamu"}` });
    }
    const reply = data.choices?.[0]?.message?.content || "Maaf, Tarna lagi sibuk, coba lagi.";
    return Response.json({ reply });
  } catch (e: any) {
    return Response.json({ reply: "Ada gangguan di jalur penghubung: " + e.message });
  }
}
