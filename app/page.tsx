"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

export type Product = {
  id: string
  name: string
  description?: string
  price: number // integer IDR
  image_url?: string
  category: "food" | "drink"
}

export type CartItem = { id: string; name: string; unit_price: number; qty: number; image_url?: string }

function formatIDR(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(n)
}

type NavbarProps = {
  cartCount: number
  onOpenCart: () => void
}
export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  return (
    <header className="sticky top-4 z-30">
      <div className="mx-auto max-w-6xl px-4">
        <nav
          aria-label="Primary"
          className="flex items-center justify-between rounded-full border border-slate-200 bg-white/70 px-4 py-2 backdrop-blur shadow-md"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full px-3 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <svg className="h-5 w-5 text-emerald-700" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M6.5 2a.75.75 0 0 1 .75.75V7c0 1.657-1.343 3-3 3H4v11.25a.75.75 0 0 1-1.5 0V10H2.75c-1.657 0-3-1.343-3-3V2.75A.75.75 0 0 1 .5 2h6zM14.25 2a3.75 3.75 0 0 1 3.75 3.75V10h.75a.75.75 0 0 1 0 1.5h-.75v9.75a.75.75 0 0 1-1.5 0V11.5H16.5a.75.75 0 0 1 0-1.5h.75V5.75a2.25 2.25 0 1 0-4.5 0V10H12a.75.75 0 0 1 0 1.5h.75v9.75a.75.75 0 0 1-1.5 0V11.5H10.5a.75.75 0 0 1 0-1.5h.75V5.75A3.75 3.75 0 0 1 14.25 2z" />
            </svg>
            <span className="font-semibold text-slate-800">EatAnythingResto</span>
          </Link>

          <div className="flex items-center gap-2">
            {/* (Deleted the Menu <a href="#menu">) */}
            <Link
              href="/admin"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 transition-transform hover:scale-[1.01] hover:shadow-sm"
            >
              Admin
            </Link>
            <button
              onClick={onOpenCart}
              className="relative rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2 text-white hover:from-emerald-700 hover:to-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 transition-transform hover:scale-[1.01] hover:shadow-sm"
              aria-label="Open cart"
            >
              <svg className="mr-2 inline-block h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M3 3a1 1 0 0 0 0 2h1.28l.401 1.606 1.556 6.222A2 2 0 0 0 8.173 14h8.78a2 2 0 0 0 1.94-1.515l1.6-6.4A1 1 0 0 0 19.52 5H6.72l-.2-.8A2 2 0 0 0 4.28 3H3zm5.5 16a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />
              </svg>
              Cart
              {cartCount > 0 && (
                <span
                  className="absolute -right-2 -top-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-sky-600 px-1 text-xs font-semibold text-white"
                  aria-label={`${cartCount} items in cart`}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </nav>
      </div>
    </header>
  )
}

export function Hero() {
  return (
    <section className="mx-auto mt-10 max-w-6xl px-4 text-center">
      <div
        className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/80 p-10 shadow-sm backdrop-blur"
        style={{
          backgroundImage: "url('/indonesian-food-table-top-view.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-white/70" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            maskImage:
              "radial-gradient(300px circle at 20% 20%, black, transparent), radial-gradient(260px circle at 80% 30%, black, transparent)",
            WebkitMaskImage:
              "radial-gradient(300px circle at 20% 20%, black, transparent), radial-gradient(260px circle at 80% 30%, black, transparent)",
          }}
        >
          <div className="absolute inset-0 bg-emerald-200/30" />
          <div className="absolute inset-0 bg-orange-200/30 mix-blend-multiply" />
        </div>

        <h1 className="relative z-10 text-balance text-3xl font-bold text-slate-900 md:text-5xl">EatAnythingResto</h1>
        <p className="relative z-10 mx-auto mt-4 max-w-2xl text-pretty text-slate-700 md:text-lg">
          Hidangan hangat dan segar setiap hari — makanan rumahan Indonesia, minuman menyegarkan, dan senyum di setiap
          sajian.
        </p>
        <div className="relative z-10 mt-6">
          <a
            href="#food"
            className="inline-flex items-center rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-5 py-2.5 text-white shadow-sm transition hover:shadow-md hover:from-emerald-700 hover:to-emerald-600 hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            View Menu
          </a>
        </div>
      </div>
    </section>
  )
}

type ProductCardProps = {
  product: Product
  onAdd: (item: CartItem) => void
}
export function ProductCard({ product, onAdd }: ProductCardProps) {
  const { id, name, description, price, image_url } = product
  const img = image_url || "https://placehold.co/640x400?text=No+Image"
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white/80 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-lg">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {/* Using next/image for local files; remote placeholder uses standard img for simplicity */}
        {img.startsWith("http") ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img || "/placeholder.svg"}
            alt={name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <Image
            src={img || "/placeholder.svg"}
            alt={name}
            fill
            className="object-cover transition duration-300 group-hover:scale-[1.02]"
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold text-slate-900">{name}</h3>
        {description ? (
          <p className="mt-1 line-clamp-2 text-sm text-slate-600">{description}</p>
        ) : (
          <p className="mt-1 text-sm text-slate-500">No description available.</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="font-semibold text-slate-900">{formatIDR(price)}</span>
          <button
            onClick={() => onAdd({ id, name, unit_price: price, qty: 1 })}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 transition-transform hover:scale-[1.01] hover:shadow-sm"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  )
}

type SectionProps = {
  id: string
  title: string
  products: Product[]
  onAdd: (item: CartItem) => void
}
export function Section({ id, title, products, onAdd }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto mt-10 max-w-6xl px-4">
      <h2 id={`${id}-title`} className="text-xl font-bold text-slate-900 md:text-2xl">
        {title}
      </h2>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={onAdd} />
        ))}
      </div>
    </section>
  )
}

type CartDrawerProps = {
  open: boolean
  onClose: () => void
  items: CartItem[]
  onInc: (id: string) => void
  onDec: (id: string) => void
  onRemove: (id: string) => void
  onClear: () => void
  onCheckout: (items: CartItem[]) => void
  productLookup?: (id: string) => Product | undefined
}
export function CartDrawer({
  open,
  onClose,
  items,
  onInc,
  onDec,
  onRemove,
  onClear,
  onCheckout,
  productLookup,
}: CartDrawerProps) {
  const total = useMemo(() => items.reduce((sum, it) => sum + it.unit_price * it.qty, 0), [items])

  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose()
    },
    [open, onClose],
  )

  useEffect(() => {
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onKey])

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-slate-900/40 transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={onClose}
        aria-hidden={!open}
      />
      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`fixed right-0 top-0 z-50 h-full w-full max-w-md transform bg-white/80 backdrop-blur transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-slate-200 p-4">
            <h3 className="text-lg font-semibold text-slate-900">Your Cart</h3>
            <button
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              onClick={onClose}
            >
              Close
            </button>
          </div>

          <div className="flex-1 overflow-auto p-4">
            {items.length === 0 ? (
              <p className="text-slate-600">Your cart is empty.</p>
            ) : (
              <ul className="space-y-3">
                {items.map((it) => {
                  const p = productLookup?.(it.id)
                  const thumb = p?.image_url
                  return (
                    <li key={it.id} className="rounded-2xl border border-slate-200 bg-white/70 p-3 shadow-sm">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative h-10 w-12 overflow-hidden rounded bg-slate-100 shrink-0">
                            {thumb ? (
                              thumb.startsWith("/") ? (
                                <Image
                                  src={thumb || "/placeholder.svg"}
                                  alt={it.name}
                                  fill
                                  className="object-cover"
                                  sizes="48px"
                                />
                              ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={thumb || "/placeholder.svg"}
                                  alt={it.name}
                                  className="h-full w-full object-cover"
                                />
                              )
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src="https://placehold.co/96x64?text=No+Img"
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            )}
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
                        <div className="flex items-center gap-2">
                          <button
                            aria-label={`Decrease ${it.name}`}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                            onClick={() => onDec(it.id)}
                          >
                            –
                          </button>
                          <button
                            aria-label={`Increase ${it.name}`}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                            onClick={() => onInc(it.id)}
                          >
                            +
                          </button>
                          <button
                            aria-label={`Remove ${it.name}`}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50 text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                            onClick={() => onRemove(it.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div className="border-t border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-700">Total</span>
              <span className="text-lg font-semibold text-slate-900">{formatIDR(total)}</span>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                onClick={onClear}
                disabled={items.length === 0}
              >
                Clear
              </button>
              <button
                className="flex-1 rounded-xl bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() => onCheckout(items)}
                disabled={items.length === 0}
              >
                Checkout
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

type LandingPageProps = {
  products: Product[]
  onCheckout: (items: CartItem[]) => void
}
export function LandingPage({ products, onCheckout }: LandingPageProps) {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<CartItem[]>([])
  const onOpen = () => setOpen(true)
  const onClose = () => setOpen(false)

  const foods = useMemo(() => products.filter((p) => p.category.toLowerCase() === "food"), [products])
  const drinks = useMemo(() => products.filter((p) => p.category.toLowerCase() === "drink"), [products])
  const popular = useMemo(() => products.slice(0, Math.min(3, products.length)), [products])

  const productMap = useMemo(() => {
    const m = new Map<string, Product>()
    products.forEach((p) => m.set(p.id, p))
    return m
  }, [products])
  const lookup = useCallback((id: string) => productMap.get(id), [productMap])

  const add = useCallback((item: CartItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((p) => p.id === item.id)
      if (idx >= 0) {
        const copy = [...prev]
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 }
        return copy
      }
      return [...prev, item]
    })
  }, [])

  const inc = useCallback((id: string) => {
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, qty: p.qty + 1 } : p)))
  }, [])
  const dec = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, qty: Math.max(0, p.qty - 1) } : p)).filter((p) => p.qty > 0),
    )
  }, [])
  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((p) => p.id !== id))
  }, [])
  const clear = useCallback(() => setItems([]), [])

  const onCheckoutWithImages = useCallback(
    (its: CartItem[]) => {
      const enriched = its.map((it) => {
        const p = productMap.get(it.id)
        return { ...it, image_url: p?.image_url }
      })
      // Passing through to the provided onCheckout (extra fields are OK)
      onCheckout(enriched as any)
    },
    [onCheckout, productMap],
  )

  useEffect(() => {
    if (open) document.body.style.overflow = "hidden"
    else document.body.style.overflow = ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-orange-50 to-amber-50 text-slate-800">
      <Navbar cartCount={items.reduce((a, c) => a + c.qty, 0)} onOpenCart={onOpen} />
      <main id="menu" className="pb-16">
        <Hero />
        {popular.length > 0 && <Section id="popular" title="Popular" products={popular} onAdd={add} />}
        <Section id="food" title="Food" products={foods} onAdd={add} />
        <Section id="drink" title="Drinks" products={drinks} onAdd={add} />
      </main>

      <footer className="mt-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur">
            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-3">
              <div className="text-left">
                <h3 className="text-lg font-semibold text-slate-900">EatAnythingResto</h3>
                <p className="mt-1 text-sm text-slate-600">Jl. Contoh No. 123, Jakarta Pusat</p>
                <p className="mt-1 text-sm text-slate-600">Tel: +62 000 0000 000 · Email: eat@anywhere.test</p>
              </div>
              <div className="text-left">
                <h4 className="text-sm font-semibold text-slate-900">Quick Links</h4>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>
                    <a className="text-slate-700 hover:text-emerald-700" href="#food">
                      Menu
                    </a>
                  </li>
                  <li>
                    <a className="text-slate-700 hover:text-emerald-700" href="#popular">
                      Popular
                    </a>
                  </li>
                  <li>
                    <a className="text-slate-700 hover:text-emerald-700" href="#drink">
                      Drinks
                    </a>
                  </li>
                </ul>
              </div>
              <div className="text-left md:text-right">
                <div className="inline-flex gap-3">
                  <a
                    href="#"
                    aria-label="Instagram"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
                      <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5a5 5 0 1 0 .001 10.001A5 5 0 0 0 12 7zm0 1.8a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4zM18 6.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />
                    </svg>
                  </a>
                  <a
                    href="#"
                    aria-label="WhatsApp"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
                      <path d="M20.52 3.48A11.93 11.93 0 0 0 12.02 0C5.42 0 .07 5.35.07 11.94c0 2.1.55 4.12 1.59 5.92L0 24l6.31-1.61a11.9 11.9 0 0 0 5.7 1.45h.01c6.6 0 11.95-5.35 11.95-11.94 0-3.19-1.24-6.19-3.45-8.42zM12.02 21.3c-1.84 0-3.64-.5-5.2-1.44l-.37-.22-3.74.95.99-3.64-.24-.38A9.86 9.86 0 0 1 2.16 11.94c0-5.43 4.42-9.85 9.86-9.85 2.63 0 5.1 1.03 6.96 2.9a9.76 9.76 0 0 1 2.9 6.95c0 5.43-4.43 9.86-9.86 9.86zM17.3 14.3c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.08-.3-.14-1.25-.46-2.38-1.47-.88-.78-1.48-1.74-1.65-2.03-.17-.3-.02-.45.13-.6.13-.12.3-.32.45-.47.14-.16.2-.26.3-.44.1-.2.05-.36-.02-.52-.07-.15-.67-1.6-.92-2.19-.24-.58-.49-.5-.68-.5h-.58c-.2 0-.52.08-.8.38-.27.29-1.06 1.03-1.06 2.51 0 1.47 1.08 2.9 1.23 3.1.15.2 2.12 3.25 5.15 4.55.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.1 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.08-.12-.3-.2-.6-.35z" />
                    </svg>
                  </a>
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  © {new Date().getFullYear()} EatAnythingResto. All rights reserved.
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <CartDrawer
        open={open}
        onClose={onClose}
        items={items}
        onInc={inc}
        onDec={dec}
        onRemove={removeItem}
        onClear={clear}
        onCheckout={onCheckoutWithImages}
        productLookup={lookup}
      />
    </div>
  )
}

// export const defaultProducts: Product[] = [
//   {
//     id: "nasi-goreng",
//     name: "Nasi Goreng",
//     description: "Indonesian fried rice with vegetables and chicken.",
//     price: 28000,
//     image_url: "/nasi-goreng.jpg",
//     category: "food",
//   },
//   {
//     id: "sate-ayam",
//     name: "Sate Ayam",
//     description: "Grilled chicken skewers served with peanut sauce.",
//     price: 35000,
//     image_url: "/sate-ayam.jpg",
//     category: "food",
//   },
//   {
//     id: "es-teh-manis",
//     name: "Es Teh Manis",
//     description: "Refreshing sweet iced tea.",
//     price: 12000,
//     image_url: "/es-teh-manis.jpg",
//     category: "drink",
//   },
// ]

export default function Page() {
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  
  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase.from("products").select("*")
      if (error) {
        console.error("Error fetching products:", error.message)
      } else {
        setProducts(data || [])
      }
    }
    fetchProducts()
  }, [])

  const handleCheckout = (items: CartItem[]) => {
    try {
      sessionStorage.setItem("checkout:items", JSON.stringify(items))
    } catch {}
    router.push("/checkout")
  }

  return <LandingPage products={products} onCheckout={handleCheckout} />
}
