import { NextResponse } from "next/server";
import { isLndConfigured, lndRequest } from "@/lib/lnd";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { paymentRequest } = await req.json();

  if (!isLndConfigured()) {
    return NextResponse.json(
      { error: "LND credentials not configured in .env.local" },
      { status: 400 }
    );
  }

  const start = Date.now();
  try {
    const result = await lndRequest<{
      payment_error?: string;
      payment_hash?: string;
      payment_route?: { total_fees_msat?: string };
    }>(
      process.env.LND_CUSTOMER_URL!,
      process.env.LND_CUSTOMER_MACAROON!,
      "/v1/channels/transactions",
      "POST",
      { payment_request: paymentRequest }
    );

    if (result.payment_error) {
      throw new Error(result.payment_error);
    }

    const latencyMs = Date.now() - start;
    const feeMsat = Number(result.payment_route?.total_fees_msat ?? 0);

    return NextResponse.json({
      status: "SETTLED",
      latencyMs,
      feeSat: feeMsat / 1000,
      paymentHash: result.payment_hash,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
