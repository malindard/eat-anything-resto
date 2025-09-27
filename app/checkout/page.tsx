"use client"

import type React from "react"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"

type CartItem = { id: string; name: string; unit_price: number; qty: number; image_url?: string }

function formatIDR(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(n)
}

function resolveImage(it: CartItem): string {
  if (it.image_url && it.image_url.length > 0) return it.image_url
  const id = it.id.toLowerCase()
  const name = it.name.toLowerCase()
  if (id.includes("nasi") && id.includes("goreng")) return "/nasi-goreng.jpg"
  if (id.includes("sate") && id.includes("ayam")) return "/sate-ayam.jpg"
  if (id.includes("teh") || id.includes("manis") || id.includes("es-teh")) return "/es-teh-manis.jpg"
  if (name.includes("nasi") && name.includes("goreng")) return "/nasi-goreng.jpg"
  if (name.includes("sate") && name.includes("ayam")) return "/sate-ayam.jpg"
  if (name.includes("teh") || name.includes("manis")) return "/es-teh-manis.jpg"
  return "/food-item-thumbnail.jpg"
}

function Overlay({
  open,
  onClose,
  children,
  labelledBy,
}: {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  labelledBy: string
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="absolute inset-0 grid place-items-center p-4"
      >
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-lg backdrop-blur">
          {children}
        </div>
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  const router = useRouter()

  const [items, setItems] = useState<CartItem[]>([])
  const [name, setName] = useState("")
  const [address, setAddress] = useState("")
  const [touched, setTouched] = useState<{ name: boolean; address: boolean }>({ name: false, address: false })
  const [error, setError] = useState<string | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showBackConfirm, setShowBackConfirm] = useState(false)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("checkout:items")
      if (!raw) {
        setError("Your cart is empty. Please add products to your cart first.")
        setItems([])
        return
      }
      const parsed = JSON.parse(raw) as CartItem[]
      if (!Array.isArray(parsed) || parsed.length === 0) {
        setError("Your cart is empty. Please add products to your cart first.")
        setItems([])
        return
      }
      setItems(parsed)
      setError(null)
    } catch {
      setError("Invalid cart data. Please try again.")
      setItems([])
    }
  }, [])

  const total = useMemo(() => items.reduce((sum, it) => sum + it.unit_price * it.qty, 0), [items])
  const formValid = name.trim().length > 0 && address.trim().length > 0 && items.length > 0

  function onPurchase() {
    setTouched({ name: true, address: true })
    if (!formValid) return

    setShowSuccess(true)

    // try { sessionStorage.removeItem("checkout:items") } catch {}
  }

  function confirmBackYes() {
    setShowBackConfirm(false)
    router.push("/")
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white/85 p-6 shadow-sm backdrop-blur">
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="mt-1 text-slate-600">Review your order and enter your details to complete the purchase.</p>
        <div className="mt-4 border-b border-slate-200" />

        {error && (
          <>
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              {error}
            </div>
            <div className="mt-4">
              <button
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                onClick={() => setShowBackConfirm(true)}
              >
                Back
              </button>
            </div>
          </>
        )}

        {!error && (
          <>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <section
                aria-labelledby="order-summary-title"
                className="rounded-xl border border-slate-200 bg-white/70 p-4 shadow-sm"
              >
                <h2
                  id="order-summary-title"
                  className="text-lg font-semibold text-slate-900 pb-2 border-b border-slate-200"
                >
                  Order Summary
                </h2>
                <ul className="mt-3 space-y-3">
                  {items.map((it) => (
                    <li key={it.id} className="rounded-xl border border-slate-200 bg-white/70 p-3 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative h-10 w-12 overflow-hidden rounded bg-slate-100 shrink-0">
                            <img
                              src={resolveImage(it) || "/placeholder.svg"}
                              alt={it.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {it.name} × {it.qty}
                            </p>
                            <p className="text-sm text-slate-600">
                              {formatIDR(it.unit_price)} · Subtotal:{" "}
                              <span className="font-medium">{formatIDR(it.unit_price * it.qty)}</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-800">Total</span>
                    <span className="text-xl font-bold text-emerald-700">{formatIDR(total)}</span>
                  </div>
                </div>
              </section>

              <section
                aria-labelledby="customer-details-title"
                className="rounded-xl border border-slate-200 bg-white/70 p-4 shadow-sm"
              >
                <h2
                  id="customer-details-title"
                  className="text-lg font-semibold text-slate-900 pb-2 border-b border-slate-200"
                >
                  Customer Details
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                      Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                      aria-invalid={touched.name && name.trim().length === 0}
                      aria-describedby={touched.name && name.trim().length === 0 ? "name-error" : undefined}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-400"
                      placeholder="Enter your full name"
                      required
                    />
                    {touched.name && name.trim().length === 0 && (
                      <p id="name-error" className="mt-1 text-sm text-red-600">
                        Name is required.
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="address" className="block text-sm font-medium text-slate-700">
                      Address <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      onBlur={() => setTouched((t) => ({ ...t, address: true }))}
                      aria-invalid={touched.address && address.trim().length === 0}
                      aria-describedby={touched.address && address.trim().length === 0 ? "address-error" : undefined}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-400"
                      rows={3}
                      placeholder="Street, city, postal code"
                      required
                    />
                    {touched.address && address.trim().length === 0 && (
                      <p id="address-error" className="mt-1 text-sm text-red-600">
                        Address is required.
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </div>

            <div className="mt-8 flex items-center justify-end gap-2">
              <button
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 transition-transform hover:scale-[1.01] hover:shadow-sm"
                onClick={() => setShowBackConfirm(true)}
              >
                Back
              </button>
              <button
                className="rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 transition-transform hover:scale-[1.02] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                onClick={onPurchase}
                disabled={!formValid}
              >
                Purchase
              </button>
            </div>
          </>
        )}
      </div>

      <Overlay open={showSuccess} onClose={() => setShowSuccess(false)} labelledBy="success-title">
        <div className="flex items-start gap-3">
          <div className="relative">
            <span className="absolute -inset-2 rounded-full bg-emerald-200/60 animate-ping" aria-hidden />
            <div className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white">
              <svg viewBox="0 0 20 20" className="h-6 w-6" fill="currentColor" aria-hidden>
                <path d="M16.707 5.293a1 1 0 0 1 0 1.414l-7.25 7.25a1 1 0 0 1-1.414 0l-3-3A1 1 0 0 1 5.707 9.293L8.5 12.086l6.543-6.543a1 1 0 0 1 1.414 0z" />
              </svg>
            </div>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <h3 id="success-title" className="text-lg font-semibold text-slate-900">
              Purchase Successful
            </h3>
            <p className="mt-1 text-slate-600">Your payment has been processed successfully (test mode).</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            onClick={() => setShowSuccess(false)}
          >
            Close
          </button>
          <button
            className="rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-white hover:from-emerald-700 hover:to-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            onClick={() => router.push("/")}
          >
            Go to Landing
          </button>
        </div>
      </Overlay>

      <Overlay open={showBackConfirm} onClose={() => setShowBackConfirm(false)} labelledBy="confirm-back-title">
        <h3 id="confirm-back-title" className="text-lg font-semibold text-slate-900">
          Are you sure you will back?
        </h3>
        <p className="mt-2 text-slate-600">Your current checkout data will be kept on this device.</p>
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            onClick={() => setShowBackConfirm(false)}
          >
            No
          </button>
          <button
            className="rounded-xl bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            onClick={confirmBackYes}
          >
            Yes
          </button>
        </div>
      </Overlay>
    </main>
  )
}
