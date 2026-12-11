"use client";
import { useState, useEffect } from "react";
import { supabase } from "../../src/lib/supabase";

export default function Admin() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data } = await supabase.from("payment_proofs").select("*").order("created_at", { ascending: false });
    setList(data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const setujui = async (item: any) => {
    if (!confirm(`Setujui ${item.email} - tambah ${item.paket_token} Token?`)) return;
    await supabase.from("payment_proofs").update({ status: "disetujui" }).eq("id", item.id);
    const { data: existing } = await supabase.from("user_tokens").select("*").eq("email", item.email).single();
    if (existing) {
      await supabase.from("user_tokens").update({ total_token: existing.total_token + item.paket_token }).eq("email", item.email);
    } else {
      await supabase.from("user_tokens").insert({ email: item.email, total_token: item.paket_token });
    }
    alert("✅ Token ditambahkan!");
    load();
  };

  const tolak = async (id: number) => {
    await supabase.from("payment_proofs").update({ status: "ditolak" }).eq("id", id);
    load();
  };

  if (loading) return <div className="min-h-screen bg-black text-white p-6">Loading Admin...</div>;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-4 max-w-[900px] mx-auto">
      <h1 className="text-3xl font-black">📊 Admin - Bukti Transfer</h1>
      <p className="text-zinc-400 text-sm mt-1">Total {list.length} bukti masuk • Halaman ini cuma buat kamu</p>
      <div className="flex gap-2 mt-3">
        <button onClick={load} className="bg-zinc-800 px-4 py-2 rounded-full text-sm">🔄 Refresh</button>
        <a href="/" className="bg-zinc-800 px-4 py-2 rounded-full text-sm">← Ke Beranda</a>
      </div>
      <div className="space-y-4 mt-5">
        {list.length === 0 && <p className="text-zinc-500">Belum ada bukti masuk. Coba kirim 1 bukti dari /beli dulu.</p>}
        {list.map((item) => (
          <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-4">
            <div className="flex justify-between gap-2"><p className="font-bold truncate">{item.email}</p><span className={`text-xs px-2 py-1 rounded-full shrink-0 ${item.status === "disetujui" ? "bg-green-600" : item.status === "ditolak" ? "bg-red-600" : "bg-yellow-600"}`}>{item.status}</span></div>
            <p className="text-sm mt-1">{item.paket_token} Token - {item.harga_text} • {new Date(item.created_at).toLocaleString("id-ID")}</p>
            {item.bukti_url && <a href={item.bukti_url} target="_blank"><img src={item.bukti_url} className="w-full max-w-[300px] rounded-2xl mt-3 border border-zinc-700" /></a>}
            {item.status === "menunggu" && (
              <div className="flex gap-2 mt-3">
                <button onClick={() => setujui(item)} className="flex-1 bg-green-600 py-2.5 rounded-full font-bold text-sm">✅ Setujui + {item.paket_token} Token</button>
                <button onClick={() => tolak(item.id)} className="flex-1 bg-red-600 py-2.5 rounded-full font-bold text-sm">❌ Tolak</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
