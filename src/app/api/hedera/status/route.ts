import { NextResponse } from "next/server";
import { getMirrorBalanceHbar, isHederaConfigured } from "@/lib/hedera";

export const runtime = "nodejs";

export async function GET() {
  if (!isHederaConfigured()) {
    return NextResponse.json({
      configured: false,
      senderId: "0.0.100001 (Demo)",
      receiverId: "0.0.3 (Testnet Node)",
      senderBalance: 1000.0,
      receiverBalance: 500.0,
    });
  }

  try {
    const senderId = process.env.HEDERA_OPERATOR_ID!;
    const receiverId = process.env.HEDERA_RECEIVER_ID || "0.0.3";
    const [senderBalance, receiverBalance] = await Promise.all([
      getMirrorBalanceHbar(senderId),
      getMirrorBalanceHbar(receiverId),
    ]);

    return NextResponse.json({
      configured: true,
      senderId,
      receiverId,
      senderBalance,
      receiverBalance,
    });
  } catch (err) {
    return NextResponse.json(
      { configured: true, error: (err as Error).message },
      { status: 500 }
    );
  }
}
