"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Search } from "lucide-react";
import { shortAddr } from "../lib/constants";

export default function ExchangeTab({ cexWallets, darkMode, t }) {
  const [walletSearch, setWalletSearch] = useState("");
  const [walletFilter, setWalletFilter] = useState("ALL");
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = (text, key) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const filteredWallets = useMemo(() => {
    return cexWallets
      .filter((w) => {
        const q = walletSearch.toLowerCase();
        const matchesSearch =
          w.address.toLowerCase().includes(q) ||
          w.label.toLowerCase().includes(q) ||
          w.exchange.toLowerCase().includes(q);
        const matchesFilter =
          walletFilter === "ALL" ||
          (walletFilter === "HOT" && w.status.includes("Hot Wallet")) ||
          (walletFilter === "DEPOSIT" && w.status.includes("Deposit Wallet")) ||
          (walletFilter === "SWEEP" && w.status.includes("Unlabeled Sweep"));
        return matchesSearch && matchesFilter;
      })
      .slice(0, 50);
  }, [cexWallets, walletSearch, walletFilter]);

  return (
    <div className={`rounded-xl border ${t.border} ${t.surface} p-3.5 sm:p-5 space-y-3.5 sm:space-y-4`}>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-sm sm:text-base font-semibold">
            Audit Alamat Terdeteksi & Terindikasi CEX
          </h2>
          <p className={`text-[11px] sm:text-xs ${t.muted}`}>
            Menampilkan hingga 50 alamat teratas dari{" "}
            <span className="font-mono break-all">hasil_deteksi_exchange.csv</span>.
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className={`absolute left-3 top-2.5 h-3.5 w-3.5 sm:h-4 sm:w-4 ${t.muted}`} />
          <input
            value={walletSearch}
            onChange={(e) => setWalletSearch(e.target.value)}
            placeholder="Cari alamat, exchange, label..."
            className={`w-full rounded-lg border ${t.border} ${t.surfaceAlt} pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500`}
          />
        </div>
      </div>

      {/* Filter Pills (satu baris rapi bisa digeser di HP) */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {[
          { id: "ALL", label: `Semua (${cexWallets.length})` },
          { id: "HOT", label: "Hot Wallet" },
          { id: "DEPOSIT", label: "Deposit Wallet" },
          { id: "SWEEP", label: "Unlabeled Sweep" },
        ].map((pill) => (
          <button
            key={pill.id}
            onClick={() => setWalletFilter(pill.id)}
            className={`whitespace-nowrap shrink-0 rounded-full px-3 py-1 text-xs font-medium border transition ${
              walletFilter === pill.id
                ? "bg-blue-600 text-white border-blue-600"
                : `${t.border} ${t.sub} ${darkMode ? "hover:bg-[#1F2937]" : "hover:bg-slate-100"}`
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      <p className={`sm:hidden text-[10px] ${t.muted}`}>
        ← Geser tabel ke kiri/kanan untuk melihat semua kolom →
      </p>

      <div className="overflow-x-auto -mx-1 px-1">
        <table className="w-full min-w-[680px] text-left text-xs sm:text-sm">
          <thead>
            <tr className={`border-b ${t.border} ${t.muted} text-[11px] sm:text-xs uppercase tracking-wider`}>
              <th className="py-2.5 sm:py-3 pr-3 sm:pr-4">Alamat Wallet</th>
              <th className="py-2.5 sm:py-3 px-2.5 sm:px-3">Exchange</th>
              <th className="py-2.5 sm:py-3 px-2.5 sm:px-3">Status & Label</th>
              <th className="py-2.5 sm:py-3 px-2 text-right">Terima</th>
              <th className="py-2.5 sm:py-3 px-2 text-right">Kirim</th>
              <th className="py-2.5 sm:py-3 px-2 text-right">Kontrak</th>
              <th className="py-2.5 sm:py-3 pl-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/30">
            {filteredWallets.map((w) => {
              const isHot = w.status.includes("Hot");
              const isDep = w.status.includes("Deposit Wallet");
              return (
                <tr
                  key={w.address}
                  className={`${darkMode ? "hover:bg-[#1F2937]/40" : "hover:bg-slate-50"} transition`}
                >
                  <td className="py-2.5 sm:py-3 pr-3 sm:pr-4 font-mono text-xs whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span>{shortAddr(w.address)}</span>
                      <button
                        onClick={() => handleCopy(w.address, w.address)}
                        className={`${t.muted} hover:text-blue-500`}
                        title="Salin Alamat"
                      >
                        {copiedKey === w.address ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-2.5 sm:py-3 px-2.5 sm:px-3 font-medium whitespace-nowrap">
                    {w.exchange}
                  </td>
                  <td className="py-2.5 sm:py-3 px-2.5 sm:px-3">
                    <div className="flex flex-col gap-1">
                      <span
                        className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[10px] sm:text-[11px] font-medium border whitespace-nowrap ${
                          isHot
                            ? "bg-red-500/15 text-red-500 border-red-500/30"
                            : isDep
                            ? "bg-emerald-500/15 text-emerald-500 border-emerald-500/30"
                            : "bg-amber-500/15 text-amber-500 border-amber-500/30"
                        }`}
                      >
                        {isHot ? "Hot Wallet" : isDep ? "Deposit Wallet" : "Unlabeled Sweep"}
                      </span>
                      <span className={`text-[11px] sm:text-xs ${t.muted}`}>{w.label}</span>
                    </div>
                  </td>
                  <td className="py-2.5 sm:py-3 px-2 text-right tabular-nums whitespace-nowrap">
                    {w.inCount}
                  </td>
                  <td className="py-2.5 sm:py-3 px-2 text-right tabular-nums whitespace-nowrap">
                    {w.outCount}
                  </td>
                  <td className="py-2.5 sm:py-3 px-2 text-right tabular-nums whitespace-nowrap">
                    {w.contractCount}
                  </td>
                  <td className="py-2.5 sm:py-3 pl-2 text-right font-bold tabular-nums whitespace-nowrap">
                    {w.total}
                  </td>
                </tr>
              );
            })}
            {filteredWallets.length === 0 && (
              <tr>
                <td colSpan={7} className={`py-8 text-center text-sm ${t.muted}`}>
                  Tidak ada alamat yang cocok dengan pencarian Anda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}