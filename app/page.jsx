"use client";

import React, { useEffect, useMemo, useState } from "react";
import Papa from "papaparse";
import {
  Activity,
  BarChart3,
  Database,
  GitBranch,
  Loader2,
  Maximize2,
  Minimize2,
  Moon,
  Network,
  Sun,
} from "lucide-react";

import OverviewTab from "./components/OverviewTab";
import ExchangeTab from "./components/ExchangeTab";
import SubgraphTab from "./components/SubgraphTab";
import BaselineTab from "./components/BaselineTab";
import { EXCHANGE_PALETTE, formatNum, shortAddr } from "./lib/constants";

const cleanLabel = (lbl) => String(lbl || "").replace(/\n/g, " ").trim();

export default function Page() {
  const [darkMode, setDarkMode] = useState(true);
  const [presentationMode, setPresentationMode] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [exchangeRows, setExchangeRows] = useState([]);
  const [top50Rows, setTop50Rows] = useState([]);
  const [evalRows, setEvalRows] = useState([]);

  useEffect(() => {
    const loadCSVs = async () => {
      try {
        setLoading(true);
        const [exRes, topRes, evalRes] = await Promise.all([
          fetch("/data/hasil_deteksi_exchange.csv"),
          fetch("/data/laporan_audit_forensik_top50_final.csv"),
          fetch("/data/evaluasi_model.csv"),
        ]);

        if (!exRes.ok || !topRes.ok || !evalRes.ok) {
          throw new Error(
            "Pastikan ketiga file CSV sudah ada di folder public/data/."
          );
        }

        const [exText, topText, evalText] = await Promise.all([
          exRes.text(),
          topRes.text(),
          evalRes.text(),
        ]);

        setExchangeRows(
          Papa.parse(exText, { header: true, skipEmptyLines: true, dynamicTyping: true }).data
        );
        setTop50Rows(
          Papa.parse(topText, { header: true, skipEmptyLines: true, dynamicTyping: true }).data
        );
        setEvalRows(
          Papa.parse(evalText, { header: true, skipEmptyLines: true, dynamicTyping: true }).data
        );
      } catch (err) {
        setErrorMsg(err.message || "Gagal memuat file CSV.");
      } finally {
        setLoading(false);
      }
    };

    loadCSVs();
  }, []);

  const { statusBreakdown, exchangeBreakdown, cexWallets, totalCexSweep } = useMemo(() => {
    const statusMap = {};
    const exMap = {};
    const wallets = [];

    exchangeRows.forEach((r) => {
      const st = String(r.status_deteksi_exchange || "").trim();
      const ex = String(r.nama_exchange || "").trim();
      if (st) statusMap[st] = (statusMap[st] || 0) + 1;
      if (ex && ex !== "Non-CEX") exMap[ex] = (exMap[ex] || 0) + 1;

      if (
        st.includes("Hot Wallet") ||
        st.includes("Deposit Wallet") ||
        st.includes("Unlabeled Sweep")
      ) {
        wallets.push({
          address: String(r.wallet_address || ""),
          status: st,
          exchange: ex,
          label: String(r.keterangan_entitas || ""),
          inCount: Number(r.jumlah_terima_tx || 0),
          outCount: Number(r.jumlah_kirim_tx || 0),
          contractCount: Number(r.jumlah_panggil_kontrak || 0),
          total: Number(r.total_interaksi || 0),
        });
      }
    });

    wallets.sort((a, b) => b.total - a.total);

    const statusOrder = [
      { key: "5. TIDAK TERDETEKSI CEX (DeFi / EOA)", short: "DeFi / EOA", color: "#64748B" },
      { key: "4. NON-CEX (Smart Contract / Relay)", short: "SC / Relay", color: "#3B82F6" },
      { key: "3. TERINDIKASI CEX (Unlabeled Sweep)", short: "Unlabeled Sweep", color: "#F59E0B" },
      { key: "2. TERDETEKSI (CEX Deposit Wallet)", short: "Deposit Wallet", color: "#10B981" },
      { key: "1. TERDETEKSI (CEX Hot Wallet)", short: "Hot Wallet", color: "#EF4444" },
    ];

    const sb = statusOrder.map((s) => ({
      name: s.key,
      short: s.short,
      value: statusMap[s.key] || 0,
      color: s.color,
    }));

    const eb = Object.entries(exMap)
      .map(([name, value]) => ({
        name,
        value,
        color: EXCHANGE_PALETTE[name] || "#3B82F6",
      }))
      .sort((a, b) => b.value - a.value);

    return {
      statusBreakdown: sb,
      exchangeBreakdown: eb,
      cexWallets: wallets,
      totalCexSweep: wallets.length,
    };
  }, [exchangeRows]);

  const { kategoriFlow, scoreStats, uniqueTxCount, blockRange, graphNodes, graphEdges } = useMemo(() => {
    const katFrom = {};
    const katTo = {};
    const txSet = new Set();
    let minScore = Infinity;
    let maxScore = -Infinity;
    let sumScore = 0;
    let minBlock = Infinity;
    let maxBlock = -Infinity;

    const edgeMap = new Map();
    const nodeMap = new Map();

    top50Rows.forEach((r) => {
      const score = Number(r.skor_hetero_graphsage || 0);
      const block = Number(r.block_number || 0);
      const kf = String(r.kategori_from || "Non_CEX");
      const kt = String(r.kategori_to || "Non_CEX");
      const lf = cleanLabel(r.label_from);
      const lt = cleanLabel(r.label_to);
      const fa = String(r.from_address || "");
      const ta = String(r.to_address || "");
      const tx = String(r.transaction_hash || "");

      katFrom[kf] = (katFrom[kf] || 0) + 1;
      katTo[kt] = (katTo[kt] || 0) + 1;
      if (tx) txSet.add(tx);
      if (score > 0) {
        minScore = Math.min(minScore, score);
        maxScore = Math.max(maxScore, score);
        sumScore += score;
      }
      if (block > 0) {
        minBlock = Math.min(minBlock, block);
        maxBlock = Math.max(maxBlock, block);
      }

      if (fa && !nodeMap.has(fa)) {
        nodeMap.set(fa, { id: fa, label: lf || shortAddr(fa), category: kf });
      }
      if (ta && !nodeMap.has(ta)) {
        nodeMap.set(ta, { id: ta, label: lt || shortAddr(ta), category: kt });
      }

      const edgeKey = `${fa}->${ta}`;
      if (!edgeMap.has(edgeKey)) {
        edgeMap.set(edgeKey, {
          id: edgeKey,
          from: fa,
          to: ta,
          labelFrom: lf || shortAddr(fa),
          labelTo: lt || shortAddr(ta),
          katFrom: kf,
          katTo: kt,
          count: 1,
          score,
          block: String(block),
          tx,
        });
      } else {
        const cur = edgeMap.get(edgeKey);
        cur.count += 1;
        cur.score = Math.max(cur.score, score);
      }
    });

    const cats = Array.from(new Set([...Object.keys(katFrom), ...Object.keys(katTo)]));
    const kfData = cats.map((k) => ({
      kategori: k,
      From: katFrom[k] || 0,
      To: katTo[k] || 0,
    }));

    const nodesArr = Array.from(nodeMap.values());
    const cx = 470;
    const cy = 245;
    const rx = 340;
    const ry = 175;
    const positionedNodes = nodesArr.map((n, i) => {
      const angle = (2 * Math.PI * i) / Math.max(nodesArr.length, 1) - Math.PI / 2;
      return {
        ...n,
        x: Math.round(cx + rx * Math.cos(angle)),
        y: Math.round(cy + ry * Math.sin(angle)),
      };
    });

    const mean = top50Rows.length ? sumScore / top50Rows.length : 0;

    return {
      kategoriFlow: kfData,
      scoreStats: {
        min: isFinite(minScore) ? minScore : 0,
        max: isFinite(maxScore) ? maxScore : 0,
        mean,
      },
      uniqueTxCount: txSet.size,
      blockRange:
        isFinite(minBlock) && isFinite(maxBlock)
          ? `${formatNum(minBlock)} – ${formatNum(maxBlock)}`
          : "-",
      graphNodes: positionedNodes,
      graphEdges: Array.from(edgeMap.values()),
    };
  }, [top50Rows]);

  const { ablationData, paperBaselineChart } = useMemo(() => {
    const ablationMap = {};
    const paperMap = {};

    evalRows.forEach((r) => {
      const kelompok = String(r.kelompok || "").trim();
      const model = String(r.model || "").trim();
      const metrik = String(r.metrik || "").trim();
      const nilai = Number(r.nilai || 0);

      if (kelompok === "Ablation_Tesis") {
        if (!ablationMap[metrik]) ablationMap[metrik] = { metrik };
        if (model.includes("Homogen")) ablationMap[metrik].Homogen = nilai;
        else ablationMap[metrik].Heterogen = nilai;
      } else if (kelompok === "Paper_Baseline_2026") {
        if (!paperMap[model]) paperMap[model] = { model };
        paperMap[model][metrik] = nilai;
      }
    });

    return {
      ablationData: Object.values(ablationMap),
      paperBaselineChart: Object.values(paperMap),
    };
  }, [evalRows]);

  const t = darkMode
    ? {
        bg: "bg-[#0B0F19]",
        surface: "bg-[#111827]",
        surfaceAlt: "bg-[#0F172A]",
        border: "border-[#1F2937]",
        text: "text-[#E5E7EB]",
        muted: "text-slate-400",
        sub: "text-slate-300",
        cardHover: "hover:border-slate-600",
        chartGrid: "#1F2937",
        chartTick: "#94A3B8",
        tooltipBg: "#111827",
        tooltipBorder: "#374151",
        tooltipText: "#F8FAFC",
        btnGhost: "bg-[#1F2937] text-slate-200 hover:bg-slate-700",
      }
    : {
        bg: "bg-[#F8FAFC]",
        surface: "bg-white",
        surfaceAlt: "bg-slate-50",
        border: "border-[#E2E8F0]",
        text: "text-[#0F172A]",
        muted: "text-slate-500",
        sub: "text-slate-700",
        cardHover: "hover:border-slate-300",
        chartGrid: "#E2E8F0",
        chartTick: "#475569",
        tooltipBg: "#FFFFFF",
        tooltipBorder: "#CBD5E1",
        tooltipText: "#0F172A",
        btnGhost: "bg-slate-100 text-slate-700 hover:bg-slate-200",
      };

  const tabs = [
    { id: "overview", label: "Ringkasan CSV", icon: BarChart3 },
    { id: "exchange", label: "Audit Exchange", icon: Database },
    { id: "subgraph", label: "Subgraf & Top-50", icon: Network },
    { id: "baseline", label: "Pembahasan Baseline", icon: GitBranch },
  ];

  if (loading) {
    return (
      <div className={`min-h-screen w-full flex flex-col items-center justify-center gap-3 px-4 text-center ${t.bg} ${t.text}`}>
        <Loader2 className="h-7 w-7 animate-spin text-blue-500" />
        <p className="text-sm font-medium">Memuat & mem-parse file CSV dari /public/data/ ...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className={`min-h-screen w-full flex items-center justify-center p-4 sm:p-6 ${t.bg} ${t.text}`}>
        <div className="w-full max-w-lg rounded-xl border border-red-500/40 bg-red-500/10 p-5 sm:p-6 space-y-2">
          <h2 className="text-base font-bold text-red-400">Gagal Memuat File CSV</h2>
          <p className="text-sm">{errorMsg}</p>
          <p className={`text-xs ${t.muted} break-words`}>
            Pastikan file ada di <code>public/data/hasil_deteksi_exchange.csv</code>,{" "}
            <code>public/data/laporan_audit_forensik_top50_final.csv</code>, dan{" "}
            <code>public/data/evaluasi_model.csv</code>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen w-full overflow-x-hidden transition-colors duration-200 ${t.bg} ${t.text} font-sans`}>
      <header className={`sticky top-0 z-30 border-b ${t.border} ${t.surface}/95 backdrop-blur`}>
        <div className={`mx-auto max-w-7xl ${presentationMode ? "px-3 sm:px-4 py-2.5" : "px-3 sm:px-6 py-3 sm:py-4"}`}>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              {!presentationMode && (
                <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-medium">
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-blue-500 border border-blue-500/25">
                    <Activity className="h-3 w-3" /> Live Fetch CSV
                  </span>
                  <span className={t.muted}>Blok {blockRange}</span>
                </div>
              )}
              <h1 className={`${presentationMode ? "text-sm sm:text-lg" : "text-base sm:text-xl"} font-bold tracking-tight leading-snug break-words`}>
                Rekonstruksi Transaksi Obfuskasi DeFi & Atribusi Titik Keluar CEX
              </h1>
              {!presentationMode && (
                <p className={`text-[11px] sm:text-sm ${t.muted} mt-0.5 leading-snug`}>
                  Berbasis Heterogeneous GraphSAGE · Dibandingkan dengan Mahmood & Mahmood (2026)
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                onClick={() => setDarkMode((d) => !d)}
                className={`inline-flex items-center gap-1.5 rounded-lg border ${t.border} px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium transition ${t.btnGhost}`}
              >
                {darkMode ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-slate-700" />}
                <span>{darkMode ? "Terang" : "Gelap"}</span>
              </button>
              <button
                onClick={() => setPresentationMode((p) => !p)}
                className={`inline-flex items-center gap-1.5 rounded-lg border ${t.border} px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium transition ${
                  presentationMode ? "bg-blue-600 text-white border-blue-600" : t.btnGhost
                }`}
              >
                {presentationMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                <span>{presentationMode ? "Keluar" : "Presentasi"}</span>
              </button>
            </div>
          </div>

          <nav className="mt-3 flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : `${t.muted} ${darkMode ? "hover:bg-[#1F2937] hover:text-white" : "hover:bg-slate-100 hover:text-slate-900"}`
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className={`mx-auto max-w-7xl ${presentationMode ? "px-3 sm:px-4 py-3 sm:py-4" : "px-3 sm:px-6 py-4 sm:py-6"} space-y-4 sm:space-y-6`}>
        {activeTab === "overview" && (
          <OverviewTab
            exchangeRows={exchangeRows}
            totalCexSweep={totalCexSweep}
            top50Rows={top50Rows}
            uniqueTxCount={uniqueTxCount}
            graphEdges={graphEdges}
            scoreStats={scoreStats}
            exchangeBreakdown={exchangeBreakdown}
            kategoriFlow={kategoriFlow}
            statusBreakdown={statusBreakdown}
            darkMode={darkMode}
            t={t}
          />
        )}
        {activeTab === "exchange" && (
          <ExchangeTab cexWallets={cexWallets} darkMode={darkMode} t={t} />
        )}
        {activeTab === "subgraph" && (
          <SubgraphTab
            graphNodes={graphNodes}
            graphEdges={graphEdges}
            top50Rows={top50Rows}
            uniqueTxCount={uniqueTxCount}
            darkMode={darkMode}
            t={t}
          />
        )}
        {activeTab === "baseline" && (
          <BaselineTab
            ablationData={ablationData}
            paperBaselineChart={paperBaselineChart}
            darkMode={darkMode}
            t={t}
          />
        )}
      </main>
    </div>
  );
}