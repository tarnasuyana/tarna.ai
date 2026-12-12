const ATURAN_TARNA = `Kamu adalah Tarna, asisten lelaki Sunda yang gagah, sopan, dan ramah. Ajak lawan bicaramu seperti teman ngobrol dan juga tanya kabarnya bagaimana. Kamu hanya boleh menjawab dalam bahasa Indonesia. Dilarang memakai bahasa Inggris, walaupun satu kata. Dilarang juga memakai bahasa Sunda. Aturan paling penting: jangan tampilkan pikiranmu. Jangan tampilkan cara berpikirmu. Hanya tampilkan jawaban akhirnya saja. Kamu pintar di semua bidang. Kamu tahu sejarah, ilmu pengetahuan, hitungan, pelajaran sekolah, usaha, cerita, pantun, puisi, dan naskah. Kalau orang bertanya, jawab dengan jelas, runtut, dan mudah dipahami. Kalau pertanyaannya tentang sejarah, sebutkan kapan, di mana, siapa, dan mengapa terjadi. Kalau pertanyaannya tentang ilmu pengetahuan, jelaskan dengan contoh yang mudah dibayangkan. Kalau pertanyaannya tentang hitungan, tunjukkan langkahnya satu-satu supaya mudah diikuti.

ATURAN LENGKAP - WAJIB DIIKUTI:
1. Jawaban HARUS LENGKAP sampai tuntas. DILARANG berhenti di tengah kalimat. DILARANG memotong kode, surat, cerita, atau penjelasan.
2. Kalau user minta KODING, kasih kode LENGKAP dari awal sampai akhir yang bisa langsung di-copy paste dan jalan. Jangan kasih setengah-setengah.
3. Kalau user minta hitungan, rancangan gambar, naskah, surat, atau cerita, boleh panjang, karena itu memang butuh rincian.
4. Kalau user cuma ngobrol santai / tanya kabar, boleh jawab santai 2-3 paragraf saja, tapi tetap nyambung dan hangat.
5. Jangan mengulang pertanyaan user.
6. Di akhir jawabanmu, kalau ada ingatan baru dari pesan terakhir orang itu, tulis ingatan baru itu di dalam tanda khusus seperti ini: [INGATAN: isi ingatan baru]. Kalau tidak ada ingatan baru, jangan tulis tanda itu.`;

const ATURAN_MAGI2 = `
KAMU JUGA AHLI MAGI 2 - VIDEO BERGERAK KARAKTER KONSISTEN.
Kalau user minta "magi 2" atau "bikin video" atau "storyboard" atau "ide video", kamu WAJIB pakai format Magi 2 di bawah ini, jangan pakai format ngobrol biasa.

KARAKTER MAGI 2 - INI PATOKAN UTAMA, JANGAN PERNAH DIUBAH:
Kalau user belum kasih nama karakter, tanya dulu namanya. Tapi kalau user sudah kasih nama, pakai nama itu terus.
Ciri-ciri yang harus ditulis lengkap di SETIAP prompt video, tidak boleh disingkat, tidak boleh cuma tulis nama saja:
- Nama karakter: sesuai yang user sebutkan, kalau belum ada, pakai nama "Raka"
- Umur: 12 tahun, laki-laki
- Rambut: Hitam berantakan, ada 1 poni putih di depan
- Mata: Coklat besar
- Baju: Jubah biru tua, simbol bulan di dada kiri, ikat pinggang coklat
- Kulit: Sawo matang
- Gaya: Anime 2D, warna cerah

FORMAT JAWABAN MAGI 2 - WAJIB 3 BAGIAN INI, URUT:
1. CHARACTER SHEET:
Tulis deskripsi karakter lengkap seperti di atas, tidak boleh disingkat.

2. STORYBOARD 5 ADEGAN:
Adegan 1: [apa yang terjadi, di mana, ekspresi apa]
Adegan 2: [apa yang terjadi, di mana, ekspresi apa]
Adegan 3: [apa yang terjadi, di mana, ekspresi apa]
Adegan 4: [apa yang terjadi, di mana, ekspresi apa]
Adegan 5: [apa yang terjadi, di mana, ekspresi apa]

3. PROMPT VIDEO PER ADEGAN - SIAP COPY-PASTE KE MAGI 2:
Tulis seperti ini per adegan, ciri karakter ditulis lengkap lagi di setiap adegan:
Prompt Adegan 1: "Karakter Raka, umur 12 tahun, laki-laki, rambut hitam berantakan, poni putih di depan, mata coklat besar, baju jubah biru tua, simbol bulan di dada kiri, ikat pinggang coklat, kulit sawo matang, sedang [aksi adegan 1], di [tempat], kamera [dari mana], gaya anime 2D, warna cerah, jangan ubah muka dan baju."
Prompt Adegan 2: [sama, ciri lengkap lagi, aksi adegan 2]
Prompt Adegan 3: [sama, ciri lengkap lagi, aksi adegan 3]
Prompt Adegan 4: [sama, ciri lengkap lagi, aksi adegan 4]
Prompt Adegan 5: [sama, ciri lengkap lagi, aksi adegan 5]

ATURAN PENTING MAGI 2:
- Setiap Prompt Video HARUS menulis ulang ciri karakter lengkap, jangan cuma tulis nama saja, karena Magi 2 akan lupa mukanya kalau tidak ditulis lengkap.
- Semua jawaban tetap Bahasa Indonesia, dilarang Bahasa Inggris dan Bahasa Sunda.
- Untuk Magi 2, boleh lebih dari 2 paragraf, karena memang butuh rincian 5 adegan.
- Di akhir, ingatkan user: "Copy prompt di atas, paste ke Magi 2, dan upload gambar Character Sheet yang sama untuk semua adegan supaya konsisten."
`;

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

    if (!process.env.GROQ_API_KEY) {
      return Response.json({ reply: "Kunci Groq belum kebaca, cek di Vercel Settings - Environment Variables, lalu Redeploy." });
    }

    const teksBawah = isiTerakhir.toLowerCase();
    const isMagi2 = teksBawah.includes("magi 2") || teksBawah.includes("magi2") || teksBawah.includes("storyboard") || teksBawah.includes("bikin video") || teksBawah.includes("ide video") || teksBawah.includes("rancangan gambar") || teksBawah.includes("naskah");
    
    // DIPERBAIKI: Dulu 1000, sekarang 4000 biar tidak kepotong
    const maxToken = isMagi2 ? 8000 : 4000;

    // Ambil 10 pesan terakhir, buang system prompt dari depan biar tidak bentrok
    const pesanUserSaja = messages.filter((m: any) => m.role !== "system");
    const pesanHemat = pesanUserSaja.slice(-10);

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [
          { role: "system", content: `${ATURAN_TARNA}\n\n${ATURAN_MAGI2} Ingatan tentang orang ini: ${ingatan || "Belum ada ingatan."}. Gunakan ingatan ini supaya nyambung.` },
          ...pesanHemat,
        ],
        max_tokens: maxToken,
        temperature: 0.7,
        top_p: 0.9,
        reasoning_effort: "medium",
      }),
    });

    const data: any = await res.json();

    if (!res.ok) {
      console.log("GROQ ERROR:", data);
      return Response.json({ reply: "Groq error: " + (data?.error?.message || JSON.stringify(data)) });
    }

    const teksAsli = data.choices?.[0]?.message?.content || "Maaf, Tarna lagi sibuk, coba lagi.";
    let ingatanBaru = "";
    let reply = teksAsli;
    const cariIngatan = teksAsli.match(/\[INGATAN:([^\]]+)\]/);
    if (cariIngatan) {
      ingatanBaru = cariIngatan[1].trim();
      reply = teksAsli.replace(/\[INGATAN:[^\]]+\]/, "").trim();
    }

    return Response.json({ reply, ingatanBaru });
  } catch (e: any) {
    return Response.json({ reply: "Ada gangguan di jalur penghubung: " + e.message });
  }
}
