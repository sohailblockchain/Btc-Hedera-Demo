import { NextResponse } from "next/server";
import { Hbar, TransferTransaction } from "@hiero-ledger/sdk";
import { getHederaClient, isHederaConfigured } from "@/lib/hedera";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { amountHbar, memo } = await req.json();

  if (!isHederaConfigured()) {
    return NextResponse.json(
      { error: "Hedera Testnet credentials not configured in .env.local" },
      { status: 400 }
    );
  }

  const start = Date.now();
  const client = getHederaClient();

  try {
    const senderId = process.env.HEDERA_OPERATOR_ID!;
    const receiverId = process.env.HEDERA_RECEIVER_ID || "0.0.3";
    const value = Number(amountHbar);

    const txResponse = await new TransferTransaction()
      .addHbarTransfer(senderId, new Hbar(-value))
      .addHbarTransfer(receiverId, new Hbar(value))
      .setTransactionMemo(memo || "Client Demo HBAR Transfer")
      .execute(client);

    const receipt = await txResponse.getReceipt(client);
    const latencyMs = Date.now() - start;
    const txId = txResponse.transactionId.toString();

    return NextResponse.json({
      status: receipt.status.toString(),
      latencyMs,
      feeUsd: 0.0001,
      transactionId: txId,
      explorerUrl: `https://hashscan.io/testnet/transaction/${txId}`,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  } finally {
    client.close();
  }
}
