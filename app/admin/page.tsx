"use client"

import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { useCallback, useMemo, useRef, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import type { Product } from "@/app/page"
import { supabase } from "@/lib/supabase"

type Extracted = { name: string; description?: string; price: number; image_url?: string }

const N8N_BASE = process.env.NEXT_PUBLIC_N8N_BASE
const ENDPOINT = N8N_BASE ? `${N8N_BASE}/webhook/ingest/product` : undefined

const formatIDR = (number: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number)
}

export default function AdminPanelPage() {
  const router = useRouter()
  
  // ALL hooks at the very top - no conditional calls
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">("idle")
  const [result, setResult] = useState<Extracted | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)

  const inputRef = useRef<HTMLInputElement | null>(null)

  // Authentication effect
  useEffect(() => {
    if (typeof window === "undefined") return
    
    const checkAuth = () => {
      const ok = sessionStorage.getItem("admin-auth") === "1"
      setIsAuthenticated(ok)
      if (!ok) {
        router.replace("/admin/login")
        return
      }
    }
    
    checkAuth()
  }, [router])

  // Products fetching effect
  useEffect(() => {
    if (!isAuthenticated) return
    
    const fetchProducts = async () => {
      setLoadingProducts(true)
      try {
        const { data, error } = await supabase.from("products").select("*")
        if (error) {
          console.error("Error fetching products:", error.message)
          setProducts([])
        } else {
          setProducts(data || [])
        }
      } catch (err) {
        console.error("Error:", err)
        setProducts([])
      } finally {
        setLoadingProducts(false)
      }
    }
    
    fetchProducts()
  }, [isAuthenticated])

  const onFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return
    const f = files[0]
    if (!f.type.startsWith("image/")) {
      setMessage("File harus berupa gambar.")
      return
    }
    if (f.size > 5 * 1024 * 1024) {
      setMessage("Ukuran maksimum 5MB.")
      return
    }
    setFile(f)
    setResult(null)
    setMessage(null)
    const url = URL.createObjectURL(f)
    setPreview(url)
  }, [])

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      onFiles(e.dataTransfer.files)
    },
    [onFiles],
  )

  const pick = useCallback(() => {
    inputRef.current?.click()
  }, [])

  const reset = useCallback(() => {
    setFile(null)
    setPreview(null)
    setStatus("idle")
    setResult(null)
    setMessage(null)
    if (inputRef.current) inputRef.current.value = ""
  }, [])

  const canUpload = useMemo(() => !!file && !!ENDPOINT && status !== "uploading", [file, status])

  const upload = useCallback(async () => {
    if (!file || !ENDPOINT) return
    setStatus("uploading")
    setMessage(null)
    try {
      const fd = new FormData()
      fd.append("image", file)
      const res = await fetch(ENDPOINT, { method: "POST", body: fd })
      const text = await res.text()
      let data: any = null
      try {
        data = JSON.parse(text)
      } catch {
        // leave data as null
      }
      if (!res.ok) {
        setStatus("error")
        setMessage(`Gagal mengunggah: ${res.status} ${res.statusText}`)
        return
      }
      setStatus("done")
      setResult(data as Extracted)
      setMessage("Produk berhasil diekstrak & disimpan.")
      
      // Refresh products list after successful upload
      const { data: refreshedData, error } = await supabase.from("products").select("*")
      if (!error && refreshedData) {
        setProducts(refreshedData)
      }
    } catch (err: any) {
      setStatus("error")
      setMessage(err?.message || "Terjadi kesalahan saat mengunggah.")
    }
  }, [file])

  const refreshProducts = useCallback(async () => {
    setLoadingProducts(true)
    try {
      const { data, error } = await supabase.from("products").select("*")
      if (error) {
        console.error("Error fetching products:", error.message)
      } else {
        setProducts(data || [])
      }
    } catch (err) {
      console.error("Error:", err)
    } finally {
      setLoadingProducts(false)
    }
  }, [])

  const handleLogout = useCallback(() => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("admin-auth")
    }
    router.replace("/admin/login")
  }, [router])

  // Loading state
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="text-slate-600">Loading...</div>
      </div>
    )
  }

  // Not authenticated
  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 px-4 py-8 text-slate-800">
      <header className="mx-auto max-w-6xl">
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-md backdrop-blur">
          <div aria-hidden className="mb-3 h-1 w-full rounded-full bg-gradient-to-r from-emerald-200 to-orange-200" />
          <h1 className="text-balance text-xl font-bold text-slate-900 md:text-2xl">Admin · EatAnythingResto</h1>
        </div>
      </header>

      <main className="mx-auto mt-6 max-w-6xl">
        {!N8N_BASE && (
          <div className="mb-4 rounded-xl border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-900">
            Peringatan: NEXT_PUBLIC_N8N_BASE belum diatur. Unggahan akan gagal sampai variabel ini tersedia.
          </div>
        )}
        
        <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-white/80 p-3 shadow-sm backdrop-blur">
          <div className="text-sm text-slate-700">
            Status:{" "}
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-emerald-800">
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden>
                <path d="M16.707 5.293a1 1 0 0 1 0 1.414l-7.25 7.25a1 1 0 0 1-1.414 0l-3-3A1 1 0 0 1 5.707 9.293L8.5 12.086l6.543-6.543a1 1 0 0 1 1.414 0z" />
              </svg>
              Logged in
            </span>
          </div>
          <div className="flex gap-2">
            <button
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              onClick={handleLogout}
            >
              Logout
            </button>
            <button
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              onClick={refreshProducts}
              disabled={loadingProducts}
            >
              {loadingProducts ? "Loading..." : "Refresh List"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Upload Card */}
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-md backdrop-blur">
            <h2 className="text-lg font-semibold text-slate-900">Upload Gambar</h2>
            <p className="mt-1 text-sm text-slate-600">
              Seret & lepas satu gambar (maks. 5MB) atau pilih dari perangkat Anda.
            </p>

            <div
              onDragOver={(e) => {
                e.preventDefault()
                e.stopPropagation()
              }}
              onDrop={onDrop}
              onClick={pick}
              className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 p-8 text-center hover:bg-slate-50 hover:border-emerald-300 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              role="button"
              aria-label="Dropzone unggahan gambar"
              tabIndex={0}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && pick()}
            >
              {preview ? (
                <div className="relative h-40 w-full overflow-hidden rounded-xl">
                  <img src={preview} alt="Preview" className="h-full w-full object-cover" />
                </div>
              ) : (
                <div className="text-slate-600">
                  <div className="mx-auto mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
                      <path d="M19 18H6a4 4 0 1 1 1.2-7.812A5 5 0 0 1 20 10a4 4 0 0 1-1 8zM13 10V6a1 1 0 1 0-2 0v4H9l3 3 3-3h-2z" />
                    </svg>
                  </div>
                  <div className="text-sm">Tarik gambar ke sini atau klik untuk memilih</div>
                  <div className="text-xs">Tipe: image/* · Maks: 5MB</div>
                </div>
              )}
            </div>

            {file && (
              <div className="mt-3 rounded-xl border border-slate-200 bg-white/60 p-3 text-sm text-slate-700">
                <div className="flex items-center justify-between">
                  <span className="truncate">{file.name}</span>
                  <span>{(file.size / 1024).toFixed(0)} KB</span>
                </div>
              </div>
            )}

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onFiles(e.target.files)}
            />

            {message && (
              <div
                className={`mt-3 rounded-xl p-3 text-sm ${
                  status === "done"
                    ? "border border-emerald-300 bg-emerald-50 text-emerald-900"
                    : status === "error"
                      ? "border border-red-300 bg-red-50 text-red-900"
                      : "border border-slate-200 bg-white/60 text-slate-700"
                }`}
              >
                {status === "done"
                  ? "Produk berhasil diekstrak & disimpan. Produk baru akan muncul di landing."
                  : message}
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <button
                className="rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 px-4 py-2 text-white hover:from-orange-700 hover:to-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 transition-transform hover:scale-[1.01] disabled:opacity-50"
                onClick={upload}
                disabled={!canUpload}
              >
                {status === "uploading" ? "Mengunggah…" : "Upload ke n8n"}
              </button>
              <button
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 transition-transform hover:scale-[1.01] hover:shadow-sm"
                onClick={reset}
                disabled={status === "uploading"}
              >
                Reset
              </button>
            </div>
          </div>

          {/* AI Result Card */}
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-md backdrop-blur">
            <h2 className="text-lg font-semibold text-slate-900">Hasil AI</h2>
            {result ? (
              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="relative h-20 w-28 overflow-hidden rounded-lg bg-slate-100">
                    {result.image_url ? (
                      result.image_url.startsWith("/") ? (
                        <Image
                          src={result.image_url}
                          alt={result.name}
                          fill
                          className="object-cover"
                          sizes="112px"
                        />
                      ) : (
                        <img
                          src={result.image_url}
                          alt={result.name}
                          className="h-full w-full object-cover"
                        />
                      )
                    ) : (
                      <img
                        src="https://placehold.co/320x200?text=No+Image"
                        alt="No image"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xl font-semibold text-slate-900">{result.name}</h3>
                    {result.description && <p className="mt-1 text-pretty text-slate-600">{result.description}</p>}
                    <p className="mt-2 font-medium text-slate-900">{formatIDR(result.price || 0)}</p>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900">
                  Produk berhasil diekstrak & disimpan. Produk baru akan muncul di landing.
                </div>

                <Link
                  href="/"
                  className="inline-flex rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Buka Landing
                </Link>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-slate-200 bg-white/60 p-4 text-sm text-slate-600">
                No image uploaded yet. Unggah gambar lalu lihat hasil ekstraksi di sini.
              </div>
            )}
          </div>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-md backdrop-blur">
          <h2 className="text-lg font-semibold text-slate-900">Menu Saat Ini</h2>
          <p className="mt-1 text-sm text-slate-600">
            Daftar menu yang tersedia dari database Supabase.
          </p>
          <div className="mt-4 max-h-64 overflow-y-auto rounded-xl border border-slate-200">
            {loadingProducts ? (
              <div className="flex items-center justify-center p-8 text-slate-600">
                <div className="text-sm">Loading products...</div>
              </div>
            ) : products.length === 0 ? (
              <div className="flex items-center justify-center p-8 text-slate-600">
                <div className="text-sm">No products found in database.</div>
              </div>
            ) : (
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-white/60 text-left text-slate-700">
                    <th className="px-3 py-2 font-medium">Gambar</th>
                    <th className="px-3 py-2 font-medium">Nama</th>
                    <th className="px-3 py-2 font-medium">Kategori</th>
                    <th className="px-3 py-2 font-medium">Harga</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr
                      key={p.id}
                      className="border-b border-slate-100 odd:bg-white even:bg-slate-50/60 hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-3 py-2">
                        <div className="relative h-12 w-16 overflow-hidden rounded bg-slate-100">
                          {p.image_url ? (
                            p.image_url.startsWith("/") ? (
                              <Image
                                src={p.image_url}
                                alt={p.name}
                                fill
                                className="object-cover"
                                sizes="64px"
                              />
                            ) : (
                              <img
                                src={p.image_url}
                                alt={p.name}
                                className="h-full w-full object-cover"
                              />
                            )
                          ) : (
                            <img
                              src="https://placehold.co/320x200?text=No+Image"
                              alt="No image"
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2 font-medium text-slate-900">{p.name}</td>
                      <td className="px-3 py-2 capitalize text-slate-700">{p.category}</td>
                      <td className="px-3 py-2 font-semibold text-slate-900">{formatIDR(p.price || 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <footer className="mt-8">
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 text-center text-sm text-slate-600 shadow-sm backdrop-blur">
            Admin Dashboard · EatAnythingResto © 2025
          </div>
        </footer>
      </main>
    </div>
  )
}