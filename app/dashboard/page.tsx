"use client"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push("/login")
      else setUser(data.user)
      setLoading(false)
    })
  }, [])

  if (loading) return <div className="p-8 text-center">Loading...</div>

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Dashboard Tarna AI</h1>
        <p className="text-zinc-400 mb-6">Halo, {user?.email}</p>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <h2 className="font-bold mb-2">Mulai Chat Baru</h2>
          <button onClick={() => router.push("/")} className="bg-white text-black px-4 py-2 rounded-full font-semibold">
            Buka Chat →
          </button>
        </div>
        <button onClick={async () => { await supabase.auth.signOut(); router.push("/login") }} className="mt-6 text-red-400 text-sm">
          Logout
        </button>
      </div>
    </div>
  )
}
