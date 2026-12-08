import { Client } from "@hiero-ledger/sdk";

export function isHederaConfigured(): boolean {
  return Boolean(
    process.env.HEDERA_OPERATOR_ID &&
      process.env.HEDERA_OPERATOR_KEY &&
      !process.env.HEDERA_OPERATOR_ID.includes("XXXXXX")
  );
}

export function getHederaClient(): Client {
  const operatorId = process.env.HEDERA_OPERATOR_ID!;
  const operatorKey = process.env.HEDERA_OPERATOR_KEY!;
  const client = Client.forTestnet();
  client.setOperator(operatorId, operatorKey);
  return client;
}

export async function getMirrorBalanceHbar(accountId: string): Promise<number> {
  const res = await fetch(
    `https://testnet.mirrornode.hedera.com/api/v1/accounts/${accountId}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error(`Mirror Node error (${res.status})`);
  const data = await res.json();
  const tinybars = Number(data?.balance?.balance ?? 0);
  return Number((tinybars / 1e8).toFixed(4));
}
