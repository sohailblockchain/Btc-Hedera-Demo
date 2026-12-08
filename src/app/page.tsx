"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import SiteHeader from "@/components/SiteHeader";
import {
  Zap,
  Globe,
  ArrowRight,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Activity,
  Copy,
  Check,
  Clock,
  Coins,
  Layers,
  Lock,
} from "lucide-react";

interface TxLog {
  id: string;
  network: "Bitcoin L2 (Lightning)" | "Hedera Network";
  amount: string;
  latencyMs: number;
  fee: string;
  settlement: string;
  explorerUrl?: string;
  timestamp: string;
}

const LN_PRESETS = [100, 1000, 10000, 50000];
const HBAR_PRESETS = [0.1, 0.5, 5, 25];

export default function DemoDashboard() {
  const [simulationMode, setSimulationMode] = useState(true);
  const [lndConfigured, setLndConfigured] = useState(false);
  const [hederaConfigured, setHederaConfigured] = useState(false);

  // Lightning State
  const [customerSat, setCustomerSat] = useState(500000);
  const [merchantSat, setMerchantSat] = useState(500000);
  const [lnAmount, setLnAmount] = useState(1000);
  const [lnMemo, setLnMemo] = useState("Coffee Micro-Payment");
  const [invoice, setInvoice] = useState<string | null>(null);
  const [lnLoading, setLnLoading] = useState(false);
  const [lnError, setLnError] = useState<string | null>(null);
  const [copiedInvoice, setCopiedInvoice] = useState(false);

  // Hedera State
  const [senderId, setSenderId] = useState("0.0.100001");
  const [receiverId, setReceiverId] = useState("0.0.3");
  const [senderHbar, setSenderHbar] = useState(1000);
  const [receiverHbar, setReceiverHbar] = useState(500);
  const [hbarAmount, setHbarAmount] = useState(0.5);
  const [hbarMemo, setHbarMemo] = useState("B2B Settlement Demo");
  const [hederaLoading, setHederaLoading] = useState(false);
  const [hederaError, setHederaError] = useState<string | null>(null);
  const [lastExplorerUrl, setLastExplorerUrl] = useState<string | null>(null);

  // Shared Activity Log
  const [logs, setLogs] = useState<TxLog[]>([]);

  const fetchStatuses = async () => {
    try {
      const [lnRes, hdRes] = await Promise.all([
        fetch("/api/lightning/status").then((r) => r.json()),
        fetch("/api/hedera/status").then((r) => r.json()),
      ]);

      setLndConfigured(Boolean(lnRes.configured));
      if (!lnRes.error && lnRes.configured) {
        setCustomerSat(lnRes.customerOutboundSat);
        setMerchantSat(lnRes.merchantInboundSat);
      }

      setHederaConfigured(Boolean(hdRes.configured));
      if (!hdRes.error) {
        setSenderId(hdRes.senderId);
        setReceiverId(hdRes.receiverId);
        if (hdRes.configured) {
          setSenderHbar(hdRes.senderBalance);
          setReceiverHbar(hdRes.receiverBalance);
        }
      }

      if (lnRes.configured || hdRes.configured) {
        setSimulationMode(false);
      }
    } catch {
      // Keep simulation defaults
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchStatuses();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const copyInvoice = () => {
    if (!invoice) return;
    navigator.clipboard.writeText(invoice);
    setCopiedInvoice(true);
    setTimeout(() => setCopiedInvoice(false), 1800);
  };

  const handleCreateInvoice = async () => {
    setLnError(null);
    setLnLoading(true);

    if (simulationMode || !lndConfigured) {
      await new Promise((r) => setTimeout(r, 120));
      const fakeBolt11 = `lnbcrt${lnAmount}0n1pj9demo${Math.random()
        .toString(36)
        .substring(2, 14)}lightninglabsclientdemo`;
      setInvoice(fakeBolt11);
      setLnLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/lightning/invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountSat: lnAmount, memo: lnMemo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setInvoice(data.paymentRequest);
    } catch (err) {
      setLnError((err as Error).message);
    } finally {
      setLnLoading(false);
    }
  };

  const handlePayInvoice = async () => {
    if (!invoice) return;
    setLnError(null);
    setLnLoading(true);

    if (simulationMode || !lndConfigured) {
      const start = performance.now();
      await new Promise((r) => setTimeout(r, 220));
      const latencyMs = Math.round(performance.now() - start);

      if (lnAmount > customerSat) {
        setLnError("Insufficient outbound channel liquidity — rebalance channel first.");
        setLnLoading(false);
        return;
      }

      setCustomerSat((prev) => prev - lnAmount);
      setMerchantSat((prev) => prev + lnAmount);
      setLogs((prev) => [
        {
          id: `LN-${Date.now()}`,
          network: "Bitcoin L2 (Lightning)",
          amount: `${lnAmount.toLocaleString()} sats`,
          latencyMs,
          fee: "0 sats (<$0.0001)",
          settlement: "Off-chain Channel Update",
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);
      setInvoice(null);
      setLnLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/lightning/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentRequest: invoice }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setLogs((prev) => [
        {
          id: data.paymentHash?.slice(0, 12) || `LN-${Date.now()}`,
          network: "Bitcoin L2 (Lightning)",
          amount: `${lnAmount.toLocaleString()} sats`,
          latencyMs: data.latencyMs,
          fee: `${data.feeSat} sats`,
          settlement: "Off-chain L2 Instant",
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);
      setInvoice(null);
      await fetchStatuses();
    } catch (err) {
      setLnError((err as Error).message);
    } finally {
      setLnLoading(false);
    }
  };

  const handleHederaTransfer = async () => {
    setHederaError(null);
    setHederaLoading(true);

    if (simulationMode || !hederaConfigured) {
      const start = performance.now();
      await new Promise((r) => setTimeout(r, 2850));
      const latencyMs = Math.round(performance.now() - start);
      const fakeTxId = `${senderId}@${Math.floor(Date.now() / 1000)}.123456789`;
      const url = `https://hashscan.io/testnet`;

      setSenderHbar((prev) => Number((prev - hbarAmount - 0.001).toFixed(4)));
      setReceiverHbar((prev) => Number((prev + hbarAmount).toFixed(4)));
      setLastExplorerUrl(url);
      setLogs((prev) => [
        {
          id: fakeTxId,
          network: "Hedera Network",
          amount: `${hbarAmount} HBAR`,
          latencyMs,
          fee: "$0.0001 (Fixed USD)",
          settlement: "On-ledger Hashgraph Finality",
          explorerUrl: url,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);
      setHederaLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/hedera/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountHbar: hbarAmount, memo: hbarMemo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setLastExplorerUrl(data.explorerUrl);
      setLogs((prev) => [
        {
          id: data.transactionId,
          network: "Hedera Network",
          amount: `${hbarAmount} HBAR`,
          latencyMs: data.latencyMs,
          fee: `$${data.feeUsd} (Fixed USD)`,
          settlement: `On-ledger (${data.status})`,
          explorerUrl: data.explorerUrl,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);
      await fetchStatuses();
    } catch (err) {
      setHederaError((err as Error).message);
    } finally {
      setHederaLoading(false);
    }
  };

  const totalChannelCapacity = Math.max(customerSat + merchantSat, 1);
  const customerPct = Math.round((customerSat / totalChannelCapacity) * 100);

  return (
    <div className="app-background bg-grid-pattern relative min-h-screen overflow-hidden text-slate-100">
      {/* Ambient Gradient Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-32 h-[500px] w-[500px] rounded-full bg-amber-500/10 blur-[120px]" />
        <div className="absolute -top-40 -right-32 h-[500px] w-[500px] rounded-full bg-indigo-500/15 blur-[120px]" />
      </div>

      {/* Top Sticky Navbar */}
      <SiteHeader
        actions={
          <>
            <button
              onClick={() => setSimulationMode(!simulationMode)}
              className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition xl:inline-flex ${
                simulationMode
                  ? "border-amber-400/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
                  : "border-emerald-400/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${simulationMode ? "bg-amber-400 animate-pulse" : "bg-emerald-400 animate-pulse"}`} />
              {simulationMode ? "Simulation" : "Live Testnet"}
            </button>
            <button
              onClick={fetchStatuses}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              title="Refresh Network Balances"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </>
        }
      />

      <main className="relative z-10 mx-auto max-w-7xl space-y-8 px-6 py-8">
        {/* Executive Comparison Strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Settlement Finality</span>
              <Clock className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-sm font-bold text-amber-300">&lt; 1 sec (LN)</span>
              <span className="text-xs text-slate-500">vs</span>
              <span className="text-sm font-bold text-indigo-300">~3 sec (HBAR)</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Fee Model</span>
              <Coins className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-sm font-bold text-amber-300">~0 sats routing</span>
              <span className="text-xs text-slate-500">vs</span>
              <span className="text-sm font-bold text-indigo-300">$0.0001 fixed</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Privacy & Ledger</span>
              <Lock className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-sm font-bold text-amber-300">Off-chain Private</span>
              <span className="text-xs text-slate-500">vs</span>
              <span className="text-sm font-bold text-indigo-300">Public Auditable</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Operations Overhead</span>
              <Layers className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-sm font-bold text-amber-300">Channel Liquidity</span>
              <span className="text-xs text-slate-500">vs</span>
              <span className="text-sm font-bold text-indigo-300">Native Accounts</span>
            </div>
          </div>
        </section>

        {/* Side-by-Side Live Interactive Cards */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* LEFT: BITCOIN LIGHTNING LABS */}
          <section className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-amber-500/20 bg-gradient-to-b from-slate-900/90 to-[#0a0f1d]/95 p-6 shadow-2xl shadow-black/50 backdrop-blur-xl">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />

            <div className="space-y-6">
              {/* Card Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/25 bg-amber-500/15 text-amber-400 shadow-inner">
                    <Zap className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Bitcoin Layer 2 — Lightning Labs
                    </h2>
                    <p className="text-xs text-slate-400">
                      LND Off-Chain Payment Channels (BOLT11)
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-300">
                  {lndConfigured && !simulationMode ? "Live Polar LND" : "Simulated LND"}
                </span>
              </div>

              {/* Channel Liquidity Visualizer */}
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400">Customer Outbound</span>
                    <p className="font-mono text-base font-bold text-amber-400">
                      {customerSat.toLocaleString()} <span className="text-xs font-normal">sats</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400">Merchant Inbound</span>
                    <p className="font-mono text-base font-bold text-emerald-400">
                      {merchantSat.toLocaleString()} <span className="text-xs font-normal">sats</span>
                    </p>
                  </div>
                </div>

                <div className="h-3.5 w-full overflow-hidden rounded-full bg-emerald-500/25 p-0.5 ring-1 ring-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-500 ease-out"
                    style={{ width: `${customerPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Channel Split: {customerPct}% Outbound / {100 - customerPct}% Inbound</span>
                  <span className="text-amber-300/80">Off-chain Balance Shift</span>
                </div>
              </div>

              {/* Inputs + Presets */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-300">Quick Micro-Payment Amount</span>
                  <div className="flex gap-1.5">
                    {LN_PRESETS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setLnAmount(amt)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                          lnAmount === amt
                            ? "bg-amber-500 text-slate-950 font-semibold"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        {amt.toLocaleString()} sats
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-400">Amount (Satoshis)</label>
                    <input
                      type="number"
                      value={lnAmount}
                      onChange={(e) => setLnAmount(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 font-mono text-sm text-white outline-none transition focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-400">Invoice Memo</label>
                    <input
                      type="text"
                      value={lnMemo}
                      onChange={(e) => setLnMemo(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/20"
                    />
                  </div>
                </div>
              </div>

              {/* Action Area */}
              {!invoice ? (
                <button
                  onClick={handleCreateInvoice}
                  disabled={lnLoading}
                  className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-50"
                >
                  {lnLoading ? "Generating BOLT11 Invoice..." : "Step 1: Merchant Generate BOLT11 Invoice"}
                </button>
              ) : (
                <div className="rounded-2xl border border-amber-400/30 bg-amber-500/[0.06] p-4 space-y-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="mx-auto shrink-0 rounded-xl bg-white p-2.5 shadow-md sm:mx-0">
                      <QRCodeSVG value={invoice} size={104} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-amber-300">
                          BOLT11 Payment Request Ready
                        </span>
                        <button
                          onClick={copyInvoice}
                          className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[11px] text-slate-200 hover:bg-white/20"
                        >
                          {copiedInvoice ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy
                            </>
                          )}
                        </button>
                      </div>
                      <p className="rounded-lg bg-black/50 p-2 font-mono text-[11px] leading-relaxed text-slate-300 break-all">
                        {invoice}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      onClick={handlePayInvoice}
                      disabled={lnLoading}
                      className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
                    >
                      {lnLoading ? "Routing Instant Payment..." : "Step 2: Customer Pay Instantly"}
                    </button>
                    <button
                      onClick={() => setInvoice(null)}
                      className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/10"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {lnError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{lnError}</span>
                </div>
              )}
            </div>

            {/* Pros & Cons Footer */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-white/10 pt-5 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-emerald-500/[0.06] p-3 ring-1 ring-emerald-500/15">
                <p className="mb-1 flex items-center gap-1.5 font-semibold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Strengths
                </p>
                <p className="leading-relaxed text-slate-300">
                  Sub-second settlement, near-zero routing fees, high privacy off-chain.
                </p>
              </div>
              <div className="rounded-xl bg-amber-500/[0.06] p-3 ring-1 ring-amber-500/15">
                <p className="mb-1 flex items-center gap-1.5 font-semibold text-amber-400">
                  <AlertTriangle className="h-3.5 w-3.5" /> Trade-offs
                </p>
                <p className="leading-relaxed text-slate-300">
                  Ongoing liquidity management, node/channel complexity, UX hurdles.
                </p>
              </div>
            </div>
          </section>

          {/* RIGHT: HEDERA NETWORK */}
          <section className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-indigo-500/25 bg-gradient-to-b from-slate-900/90 to-[#0a0f1d]/95 p-6 shadow-2xl shadow-black/50 backdrop-blur-xl">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/60 to-transparent" />

            <div className="space-y-6">
              {/* Card Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-500/15 text-indigo-400 shadow-inner">
                    <Globe className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Hedera Network (Hashgraph)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Native Account Model & Fixed USD-Pegged Fees
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-300">
                  {hederaConfigured && !simulationMode ? "Live Testnet" : "Simulated Testnet"}
                </span>
              </div>

              {/* Account Cards */}
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4 space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/5">
                    <p className="text-[11px] text-slate-400">Sender Account</p>
                    <p className="font-mono text-[11px] text-indigo-300/80">{senderId}</p>
                    <p className="mt-1 font-mono text-lg font-bold text-indigo-300">
                      {senderHbar.toLocaleString()} <span className="text-xs font-normal">HBAR</span>
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/5">
                    <p className="text-[11px] text-slate-400">Receiver Account</p>
                    <p className="font-mono text-[11px] text-emerald-300/80">{receiverId}</p>
                    <p className="mt-1 font-mono text-lg font-bold text-emerald-300">
                      {receiverHbar.toLocaleString()} <span className="text-xs font-normal">HBAR</span>
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  No payment channels or liquidity rebalancing required — transfers finalize directly on-ledger in ~3 seconds.
                </p>
              </div>

              {/* Inputs + Presets */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-300">Quick Transfer Amount</span>
                  <div className="flex gap-1.5">
                    {HBAR_PRESETS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setHbarAmount(amt)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                          hbarAmount === amt
                            ? "bg-indigo-500 text-white font-semibold"
                            : "bg-white/5 text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        {amt} HBAR
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-400">Amount (HBAR)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={hbarAmount}
                      onChange={(e) => setHbarAmount(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 font-mono text-sm text-white outline-none transition focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-400/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs text-slate-400">Transaction Memo</label>
                    <input
                      type="text"
                      value={hbarMemo}
                      onChange={(e) => setHbarMemo(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-400/20"
                    />
                  </div>
                </div>
              </div>

              {/* Execute Button */}
              <button
                onClick={handleHederaTransfer}
                disabled={hederaLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
              >
                {hederaLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Reaching Hashgraph Consensus (~3s)...
                  </>
                ) : (
                  <>
                    Execute Direct HBAR Transfer
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              {lastExplorerUrl && (
                <a
                  href={lastExplorerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-4 py-3 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/20"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    Verify deterministic finality receipt on HashScan Explorer
                  </span>
                  <ExternalLink className="h-4 w-4 shrink-0" />
                </a>
              )}

              {hederaError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{hederaError}</span>
                </div>
              )}
            </div>

            {/* Pros & Cons Footer */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-white/10 pt-5 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-emerald-500/[0.06] p-3 ring-1 ring-emerald-500/15">
                <p className="mb-1 flex items-center gap-1.5 font-semibold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Strengths
                </p>
                <p className="leading-relaxed text-slate-300">
                  ~3s finality, fixed $0.0001 fees, zero channel setup, native enterprise tokens.
                </p>
              </div>
              <div className="rounded-xl bg-indigo-500/[0.06] p-3 ring-1 ring-indigo-500/15">
                <p className="mb-1 flex items-center gap-1.5 font-semibold text-indigo-300">
                  <AlertTriangle className="h-3.5 w-3.5" /> Trade-offs
                </p>
                <p className="leading-relaxed text-slate-300">
                  Public on-ledger visibility (less private than off-chain L2), council governance.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Live Settlement Benchmark Log */}
        <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 p-6 backdrop-blur-xl">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-white">
                <Activity className="h-5 w-5 text-emerald-400" />
                Live Settlement Benchmark Log
              </h3>
              <p className="text-xs text-slate-400">
                Run both networks side by side to show your client real-time latency and fee differences.
              </p>
            </div>
            {logs.length > 0 && (
              <button
                onClick={() => setLogs([])}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
              >
                Clear Log
              </button>
            )}
          </div>

          {logs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 py-10 text-center">
              <p className="text-sm text-slate-400">
                No transactions recorded yet. Trigger a Lightning invoice payment or Hedera transfer above.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="pb-3 pr-4 font-medium">Time</th>
                    <th className="pb-3 pr-4 font-medium">Network</th>
                    <th className="pb-3 pr-4 font-medium">Amount</th>
                    <th className="pb-3 pr-4 font-medium">Measured Latency</th>
                    <th className="pb-3 pr-4 font-medium">Fee</th>
                    <th className="pb-3 font-medium">Settlement Proof</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {logs.map((log) => {
                    const isLn = log.network.includes("Lightning");
                    const speedBarWidth = Math.min(100, Math.max(8, Math.round((log.latencyMs / 3500) * 100)));
                    return (
                      <tr key={log.id} className="hover:bg-white/[0.02]">
                        <td className="py-3.5 pr-4 font-mono text-slate-400">{log.timestamp}</td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold ${
                              isLn
                                ? "bg-amber-500/15 text-amber-300"
                                : "bg-indigo-500/15 text-indigo-300"
                            }`}
                          >
                            {isLn ? <Zap className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
                            {log.network}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 font-mono font-semibold text-white">{log.amount}</td>
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-2.5">
                            <span className="w-16 font-mono font-bold text-emerald-400">
                              {log.latencyMs} ms
                            </span>
                            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                              <div
                                className={`h-full rounded-full ${
                                  isLn ? "bg-amber-400" : "bg-indigo-400"
                                }`}
                                style={{ width: `${speedBarWidth}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 text-slate-300">{log.fee}</td>
                        <td className="py-3.5">
                          {log.explorerUrl ? (
                            <a
                              href={log.explorerUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-indigo-300 hover:text-indigo-200 hover:underline"
                            >
                              {log.settlement} <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="font-medium text-amber-300">{log.settlement}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
