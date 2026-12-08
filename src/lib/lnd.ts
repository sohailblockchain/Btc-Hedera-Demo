import https from "node:https";

export function isLndConfigured(): boolean {
  return Boolean(
    process.env.LND_MERCHANT_URL &&
      process.env.LND_MERCHANT_MACAROON &&
      process.env.LND_CUSTOMER_URL &&
      process.env.LND_CUSTOMER_MACAROON
  );
}

export async function lndRequest<T>(
  baseUrl: string,
  macaroonHex: string,
  path: string,
  method: "GET" | "POST" = "GET",
  body?: Record<string, unknown>
): Promise<T> {
  const url = new URL(path, baseUrl);
  const payload = body ? JSON.stringify(body) : undefined;

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: url.hostname,
        port: url.port || 8080,
        path: url.pathname + url.search,
        method,
        rejectUnauthorized: false,
        headers: {
          "Grpc-Metadata-macaroon": macaroonHex,
          "Content-Type": "application/json",
          ...(payload ? { "Content-Length": Buffer.byteLength(payload) } : {}),
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          try {
            const parsed = JSON.parse(data);
            if (res.statusCode && res.statusCode >= 400) {
              reject(new Error(parsed.message || `LND Error ${res.statusCode}`));
            } else {
              resolve(parsed as T);
            }
          } catch {
            reject(new Error(`Invalid JSON from LND: ${data}`));
          }
        });
      }
    );

    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}
