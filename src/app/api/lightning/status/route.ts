import { NextResponse } from "next/server";
import { isLndConfigured, lndRequest } from "@/lib/lnd";

export const runtime = "nodejs";

interface ChannelBalanceResponse {
  local_balance?: { sat?: string };
  remote_balance?: { sat?: string };
}

export async function GET() {
  if (!isLndConfigured()) {
    return NextResponse.json({
      configured: false,
      customerOutboundSat: 500000,
      merchantInboundSat: 500000,
    });
  }

  try {
    const balance = await lndRequest<ChannelBalanceResponse>(
      process.env.LND_CUSTOMER_URL!,
      process.env.LND_CUSTOMER_MACAROON!,
      "/v1/balance/channels"
    );

    return NextResponse.json({
      configured: true,
      customerOutboundSat: Number(balance.local_balance?.sat ?? 0),
      merchantInboundSat: Number(balance.remote_balance?.sat ?? 0),
    });
  } catch (err) {
    return NextResponse.json(
      { configured: true, error: (err as Error).message },
      { status: 500 }
    );
  }
}
