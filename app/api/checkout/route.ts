import { NextResponse } from "next/server"

type Item = { id: string; name: string; unit_price: number; qty: number }

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const items = (body?.items || []) as Item[]
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ message: "No items provided." }, { status: 400 })
    }

    const serverKey = process.env.MIDTRANS_SERVER_KEY
    if (!serverKey) {
      return NextResponse.json({ message: "MIDTRANS_SERVER_KEY is not configured." }, { status: 500 })
    }

    const total = items.reduce((sum, it) => sum + (it.unit_price || 0) * (it.qty || 0), 0)
    if (total <= 0) {
      return NextResponse.json({ message: "Invalid total amount." }, { status: 400 })
    }

    // Build transaction payload
    const orderId = `ORDER-${Date.now()}-${Math.floor(Math.random() * 1e6)}`
    const origin = req.headers.get("origin") || req.headers.get("x-forwarded-host") || req.headers.get("host") || ""

    const baseUrl = typeof origin === "string" && origin.includes("http") ? origin : origin ? `https://${origin}` : ""

    const payload = {
      transaction_details: {
        order_id: orderId,
        gross_amount: total,
      },
      item_details: items.map((it) => ({
        id: it.id,
        price: it.unit_price,
        quantity: it.qty,
        name: it.name?.slice(0, 50) || "Item",
      })),
      credit_card: {
        secure: true,
      },
      callbacks: baseUrl
        ? {
            finish: `${baseUrl}/`,
            error: `${baseUrl}/checkout?error=1`,
            pending: `${baseUrl}/checkout?pending=1`,
          }
        : undefined,
    }

    // Midtrans Snap (Sandbox by default)
    const endpoint = "https://app.sandbox.midtrans.com/snap/v1/transactions"
    const auth = Buffer.from(`${serverKey}:`).toString("base64")

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify(payload),
    })

    const data = await res.json()
    if (!res.ok) {
      return NextResponse.json(
        { message: data?.error_messages?.[0] || data?.status_message || "Midtrans error." },
        { status: 500 },
      )
    }

    // Snap returns redirect_url we can forward to client
    return NextResponse.json({ redirect_url: data?.redirect_url, token: data?.token })
  } catch (e: any) {
    return NextResponse.json({ message: e?.message || "Unexpected error." }, { status: 500 })
  }
}
