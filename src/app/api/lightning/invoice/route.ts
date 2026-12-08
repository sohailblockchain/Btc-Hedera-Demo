import { NextResponse } from "next/server";
import { isLndConfigured, lndRequest } from "@/lib/lnd";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { amountSat, memo } = await req.json();

  if (!isLndConfigured()) {
    return NextResponse.json(
      { error: "LND credentials not configured in .env.local" },
      { status: 400 }
    );
  }

  try {
    const invoice = await lndRequest<{
      payment_request: string;
      r_hash: string;
    }>(
      process.env.LND_MERCHANT_URL!,
      process.env.LND_MERCHANT_MACAROON!,
      "/v1/invoices",
      "POST",
      { value: String(amountSat), memo: memo || "Client Demo Micro-Payment" }
    );

    return NextResponse.json({
      paymentRequest: invoice.payment_request,
      paymentHash: invoice.r_hash,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
