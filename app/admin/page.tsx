"use client";
import { useState, useEffect } from "react";
import { supabase } from "../../src/lib/supabase";

// ✅ ADMIN DIKUNCI: Cuma Gmail ini yang bisa buka
const ADMIN_EMAIL = "tarnasuyana1@gmail.com";

export default function Admin() {
  const [list, setList] = useState<any[]>([]);
  const [tokens, setTokens] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"bukti" | "token">("bukti");
  const [tambahJumlah, setTambahJumlah] = useState<{ [email: string]: string }>({});
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const load = async () => {
    const { data } = await supabase.from("payment_proofs").select("*").order("created_at", { ascending: false });
    setList(data || []);
    const { data: tokenData } = await supabase.from("user_tokens").select("*").order("total_token", { ascending: false });
    setTokens(tokenData || []);
    setLoading(false);
  };

  useEffect(() => {
    const checkAdmin = async () => {
      const { data } = await supabase.auth.getSession();
      const u = data.session?.user;
      setUser(u || null);
      if (u && u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setIsAdmin(true);
        load();
      } else {
        setIsAdmin(false);
        setLoading(false);
      }
    };
    checkAdmin();
  }, []);

  const loginGoogle = async () => {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + "/admin" } });
  };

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

  const hapusSatu = async (id: number, email: string) => {
    if (!confirm(`Hapus bukti dari ${email} ini?`)) return;
    await supabase.from("payment_proofs").delete().eq("id", id);
    load();
  };

  const hapusSemua = async () => {
    if (!confirm("Yakin hapus SEMUA riwayat bukti transfer?")) return;
    if (!confirm("Serius hapus semua? Tidak bisa dibalikin!")) return;
    await supabase.from("payment_proofs").delete().neq("id", 0);
    load();
  };

  const tambahToken = async (email: string) => {
    const jumlah = parseInt(tambahJumlah[email] || "0");
    if (!jumlah || jumlah <= 0) { alert("Isi dulu jumlah tokennya, contoh 20"); return; }
    if (!confirm(`Tambah ${jumlah} Token ke ${email}?`)) return;
    const { data: existing } = await supabase.from("user_tokens").select("*").eq("email", email).single();
    if (existing) {
      await supabase.from("user_tokens").update({ total_token: existing.total_token + jumlah }).eq("email", email);
    } else {
      await supabase.from("user_tokens").insert({ email, total_token: jumlah });
    }
    alert(`✅ Berhasil tambah ${jumlah} Token ke ${email}`);
    setTambahJumlah({ ...tambahJumlah, [email]: "" });
    load();
  };

  const resetToken = async (email: string) => {
    if (!confirm(`Reset token ${email} jadi 0?`)) return;
    await supabase.from("user_tokens").update({ total_token: 0 }).eq("email", email);
    load();
  };

  if (loading) return <div className="min-h-screen bg-black text-white p-6">Cek akses admin...</div>;

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full text-center">
          <p className="text-5xl mb-3">🔒</p>
          <h1 className="text-xl font-black">Akses Ditolak</h1>
          <p className="text-sm text-zinc-400 mt-2">Halaman ini hanya untuk Admin TARNA AI.</p>
          {user ? (
            <p className="text-xs text-red-400 mt-2">Kamu login sebagai: {user.email}<br/>Bukan email admin.</p>
          ) : (
            <p className="text-xs text-zinc-500 mt-2">Kamu belum login.</p>
          )}
          {!user && <button onClick={loginGoogle} className="w-full mt-4 py-3 bg-white text-black rounded-full font-bold text-sm">Login dengan Google sebagai Admin</button>}
          <a href="/" className="block mt-3 py-3 bg-zinc-800 rounded-full font-bold text-sm">← Kembali ke Beranda</a>
        </div>
      </div>
    );
  }

  const totalTokenAll = tokens.reduce((sum, t) => sum + (t.total_token || 0), 0);
  const filteredTokens = tokens.filter(t => t.email?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-4 max-w-[900px] mx-auto">
      <h1 className="text-3xl font-black">📊 Admin - TARNA AI</h1>
      <p className="text-sm text-green-400 mt-1">Login sebagai Admin: {user.email} ✅</p>
      <p className="text-zinc-400 text-sm">Total {list.length} bukti masuk • {tokens.length} user punya token • Total Token Beredar: {totalTokenAll}</p>

      <div className="flex gap-2 mt-3 flex-wrap">
        <button onClick={load} className="bg-zinc-800 px-4 py-2 rounded-full text-sm">🔄 Refresh</button>
        <a href="/" className="bg-zinc-800 px-4 py-2 rounded-full text-sm">← Ke Beranda</a>
        <button onClick={hapusSemua} className="bg-red-600 px-4 py-2 rounded-full text-sm font-bold">🗑 Hapus Semua Bukti</button>
      </div>

      <div className="flex gap-2 mt-5 bg-zinc-900 p-1.5 rounded-full">
        <button onClick={() => setTab("bukti")} className={`flex-1 py-2.5 rounded-full font-bold text-sm ${tab === "bukti" ? "bg-white text-black" : "text-zinc-400"}`}>💎 Bukti Transfer ({list.length})</button>
        <button onClick={() => setTab("token")} className={`flex-1 py-2.5 rounded-full font-bold text-sm ${tab === "token" ? "bg-white text-black" : "text-zinc-400"}`}>🪙 Token Pengunjung ({tokens.length})</button>
      </div>

      {tab === "bukti" && (
        <div className="space-y-4 mt-5">
          {list.length === 0 && <p className="text-zinc-500">Belum ada bukti masuk.</p>}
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
              <button onClick={() => hapusSatu(item.id, item.email)} className="w-full mt-2 bg-zinc-800 hover:bg-red-600 py-2 rounded-full text-xs font-bold">🗑 Hapus Riwayat Ini</button>
            </div>
          ))}
        </div>
      )}

      {tab === "token" && (
        <div className="mt-5">
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-4 mb-4 flex justify-between items-center">
            <div>
              <p className="text-xs opacity-80">Total Token Beredar</p>
              <p className="text-2xl font-black">🪙 {totalTokenAll} Token</p>
            </div>
            <p className="text-xs text-right opacity-80">{tokens.length} User</p>
          </div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari email pengunjung..." className="w-full bg-zinc-900 px-4 py-3 rounded-xl text-sm mb-3 outline-none border border-zinc-800" />
          <div className="space-y-3">
            {filteredTokens.map((t, i) => (
              <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3">
                <div className="flex justify-between items-center gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{t.email}</p>
                    <p className="text-xs text-zinc-400">Sisa Token: <span className="text-yellow-400 font-bold text-base">{t.total_token}</span></p>
                  </div>
                  <button onClick={() => resetToken(t.email)} className="bg-zinc-800 px-3 py-1.5 rounded-lg text-xs shrink-0">Reset 0</button>
                </div>
                <div className="flex gap-2 mt-3">
                  <input type="number" value={tambahJumlah[t.email] || ""} onChange={(e) => setTambahJumlah({ ...tambahJumlah, [t.email]: e.target.value })} placeholder="Jumlah, cth: 20" className="flex-1 bg-zinc-800 px-3 py-2.5 rounded-xl text-sm outline-none" />
                  <button onClick={() => tambahToken(t.email)} className="bg-green-600 px-4 py-2.5 rounded-xl text-sm font-bold shrink-0">➕ Tambah Token</button>
                </div>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => setTambahJumlah({ ...tambahJumlah, [t.email]: "20" })} className="bg-zinc-800 px-2.5 py-1 rounded-full text-[11px]">+20</button>
                  <button onClick={() => setTambahJumlah({ ...tambahJumlah, [t.email]: "50" })} className="bg-zinc-800 px-2.5 py-1 rounded-full text-[11px]">+50</button>
                  <button onClick={() => setTambahJumlah({ ...tambahJumlah, [t.email]: "100" })} className="bg-zinc-800 px-2.5 py-1 rounded-full text-[11px]">+100</button>
                  <button onClick={() => setTambahJumlah({ ...tambahJumlah, [t.email]: "500" })} className="bg-zinc-800 px-2.5 py-1 rounded-full text-[11px]">+500</button>
                </div>
              </div>
            ))}
            {filteredTokens.length === 0 && <p className="text-center text-zinc-500 text-sm py-6">Belum ada pengunjung yang punya token / tidak ketemu</p>}
          </div>
        </div>
      )}
    </div>
  );
}
