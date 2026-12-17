"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, Check, Copy, Search, X } from "lucide-react";
import { CATEGORY_COLORS, shortAddr } from "../lib/constants";

export default function SubgraphTab({
  graphNodes,
  graphEdges,
  top50Rows,
  uniqueTxCount,
  darkMode,
  t,
}) {
  const [selectedNode, setSelectedNode] = useState(null);
  const [activeCategories, setActiveCategories] = useState([
    "Protocol",
    "SC_Relay",
    "Non_CEX",
    "Sweep_CEX",
  ]);
  const [edgeSearch, setEdgeSearch] = useState("");
  const [sortBy, setSortBy] = useState("score");
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = (text, key) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const toggleCategory = (cat) => {
    setActiveCategories((prev) =>
      prev.includes(cat) ? (prev.length > 1 ? prev.filter((c) => c !== cat) : prev) : [...prev, cat]
    );
  };

  const filteredEdges = useMemo(() => {
    return [...graphEdges]
      .filter((e) => {
        const q = edgeSearch.toLowerCase();
        const matchesQuery =
          !q ||
          e.labelFrom.toLowerCase().includes(q) ||
          e.labelTo.toLowerCase().includes(q) ||
          e.tx.toLowerCase().includes(q) ||
          e.block.includes(q);
        const matchesCat = activeCategories.includes(e.katFrom) || activeCategories.includes(e.katTo);
        return matchesQuery && matchesCat;
      })
      .sort((a, b) =>
        sortBy === "score" ? b.score - a.score || b.count - a.count : b.count - a.count
      );
  }, [graphEdges, edgeSearch, activeCategories, sortBy]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* SVG Subgraph */}
        <div className={`lg:col-span-2 rounded-xl border ${t.border} ${t.surface} p-3.5 sm:p-5`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-3">
            <div>
              <h2 className="text-sm sm:text-base font-semibold">
                Subgraf Bukti Forensik (Dinamis dari Top-50 CSV)
              </h2>
              <p className={`text-[11px] sm:text-xs ${t.muted}`}>
                Klik node untuk melihat detail relasi yang terhubung.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["Protocol", "SC_Relay", "Non_CEX", "Sweep_CEX"].map((cat) => {
                const active = activeCategories.includes(cat);
                const c = CATEGORY_COLORS[cat];
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition ${
                      active
                        ? `${c.bg} ${darkMode ? c.text : c.lightText} ${c.border}`
                        : `${t.border} ${t.muted} opacity-50`
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <p className={`sm:hidden text-[10px] ${t.muted} mb-1.5`}>
            ← Geser subgraf ke kiri/kanan untuk melihat keseluruhan →
          </p>

          <div className={`overflow-x-auto rounded-lg border ${t.border} ${t.surfaceAlt} -mx-0.5`}>
            <svg viewBox="0 0 940 490" className="w-full h-auto min-w-[640px]">
              <defs>
                <marker
                  id="arrow"
                  viewBox="0 0 10 10"
                  refX="26"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill={darkMode ? "#64748B" : "#94A3B8"} />
                </marker>
              </defs>

              {graphEdges.map((e) => {
                const src = graphNodes.find((n) => n.id === e.from);
                const dst = graphNodes.find((n) => n.id === e.to);
                if (!src || !dst) return null;
                const visible =
                  activeCategories.includes(src.category) && activeCategories.includes(dst.category);
                const highlighted =
                  selectedNode && (selectedNode.id === src.id || selectedNode.id === dst.id);
                const mx = (src.x + dst.x) / 2;
                const my = (src.y + dst.y) / 2;
                return (
                  <g key={e.id} opacity={visible ? (highlighted ? 1 : 0.35) : 0.08}>
                    <line
                      x1={src.x}
                      y1={src.y}
                      x2={dst.x}
                      y2={dst.y}
                      stroke={
                        e.katTo === "Sweep_CEX"
                          ? "#F59E0B"
                          : highlighted
                          ? "#3B82F6"
                          : darkMode
                          ? "#475569"
                          : "#94A3B8"
                      }
                      strokeWidth={highlighted ? 2.5 : Math.min(1 + e.count * 0.3, 3)}
                      markerEnd="url(#arrow)"
                    />
                    {highlighted && (
                      <text
                        x={mx}
                        y={my - 6}
                        textAnchor="middle"
                        fontSize="10"
                        fill={t.tooltipText}
                        fontWeight="600"
                      >
                        {e.count}x ({e.score.toFixed(4)})
                      </text>
                    )}
                  </g>
                );
              })}

              {graphNodes.map((node) => {
                const visible = activeCategories.includes(node.category);
                const isSel = selectedNode?.id === node.id;
                const col = (CATEGORY_COLORS[node.category] || CATEGORY_COLORS.Non_CEX).fill;
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    className="cursor-pointer"
                    opacity={visible ? 1 : 0.2}
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSel ? 18 : 13}
                      fill={col}
                      stroke={isSel ? (darkMode ? "#FFFFFF" : "#0F172A") : "transparent"}
                      strokeWidth="2.5"
                    />
                    <rect
                      x={node.x - 58}
                      y={node.y + 16}
                      width="116"
                      height="17"
                      rx="4"
                      fill={darkMode ? "#111827" : "#FFFFFF"}
                      fillOpacity="0.92"
                    />
                    <text
                      x={node.x}
                      y={node.y + 28}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="600"
                      fill={t.tooltipText}
                    >
                      {node.label.length > 20 ? node.label.slice(0, 18) + "…" : node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Node Inspector */}
        <div className={`rounded-xl border ${t.border} ${t.surface} p-3.5 sm:p-5 flex flex-col justify-between`}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Detail Entitas Terpilih</h3>
              {selectedNode && (
                <button
                  onClick={() => setSelectedNode(null)}
                  className={`${t.muted} hover:text-blue-500`}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            {selectedNode ? (
              <div className="space-y-4">
                <div>
                  <span className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium bg-blue-500/15 text-blue-400 border border-blue-500/30">
                    {selectedNode.category}
                  </span>
                  <h4 className="mt-2 text-base font-bold break-words">{selectedNode.label}</h4>
                  <p className={`mt-1 text-xs font-mono ${t.muted}`}>{shortAddr(selectedNode.id)}</p>
                </div>
                <div className={`rounded-lg border ${t.border} ${t.surfaceAlt} p-3 space-y-2 max-h-60 overflow-y-auto`}>
                  <div className="text-xs font-semibold">Relasi Terhubung</div>
                  {graphEdges
                    .filter((e) => e.from === selectedNode.id || e.to === selectedNode.id)
                    .map((e) => (
                      <div
                        key={e.id}
                        className={`flex items-center justify-between text-xs border-b last:border-b-0 ${t.border} pb-1.5 last:pb-0`}
                      >
                        <span className="truncate pr-2">
                          {e.from === selectedNode.id ? `→ ${e.labelTo}` : `← ${e.labelFrom}`}
                        </span>
                        <span className="font-mono font-semibold shrink-0 tabular-nums">
                          {e.count}x
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            ) : (
              <p className={`text-xs ${t.muted}`}>
                Klik salah satu node pada subgraf untuk melihat detail relasi yang terhubung.
              </p>
            )}
          </div>
          <div className={`mt-4 rounded-lg border ${t.border} ${t.surfaceAlt} p-3 text-xs ${t.muted}`}>
            Total: <strong className={t.text}>{top50Rows.length} relasi</strong> ({uniqueTxCount} tx
            hash unik, {graphEdges.length} directed edges).
          </div>
        </div>
      </div>

      {/* Tabel Top-50 */}
      <div className={`rounded-xl border ${t.border} ${t.surface} p-3.5 sm:p-5 space-y-3 sm:space-y-4`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm sm:text-base font-semibold">
              Tabel Relasi Teratas
            </h2>
            <p className={`text-[11px] ${t.muted} break-all`}>
              laporan_audit_forensik_top50_final.csv
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className={`absolute left-2.5 top-2 h-3.5 w-3.5 ${t.muted}`} />
              <input
                value={edgeSearch}
                onChange={(e) => setEdgeSearch(e.target.value)}
                placeholder="Cari protokol / blok / tx..."
                className={`w-full sm:w-56 rounded-lg border ${t.border} ${t.surfaceAlt} pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={`rounded-lg border ${t.border} ${t.surfaceAlt} px-2.5 py-1.5 text-xs w-full sm:w-auto`}
            >
              <option value="score">Urut: Skor Tertinggi</option>
              <option value="count">Urut: Frekuensi</option>
            </select>
          </div>
        </div>

        <p className={`sm:hidden text-[10px] ${t.muted}`}>
          ← Geser tabel ke kiri/kanan untuk melihat semua kolom →
        </p>

        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className={`border-b ${t.border} ${t.muted} uppercase tracking-wider`}>
                <th className="py-2.5 pr-3">Skor</th>
                <th className="py-2.5 px-3">Label From</th>
                <th className="py-2.5 px-3">Label To</th>
                <th className="py-2.5 px-2 text-center">Jml</th>
                <th className="py-2.5 px-3">Blok</th>
                <th className="py-2.5 pl-3">Tx Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/30">
              {filteredEdges.map((e) => (
                <tr key={e.id} className={darkMode ? "hover:bg-[#1F2937]/40" : "hover:bg-slate-50"}>
                  <td className="py-2.5 pr-3 font-mono font-semibold text-emerald-500 tabular-nums whitespace-nowrap">
                    {e.score.toFixed(4)}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-medium">{e.labelFrom}</div>
                    <div className={`text-[10px] ${t.muted}`}>{e.katFrom}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-medium flex items-center gap-1">
                      <ArrowRight className={`h-3 w-3 shrink-0 ${t.muted}`} /> {e.labelTo}
                    </div>
                    <div className={`text-[10px] ${t.muted}`}>{e.katTo}</div>
                  </td>
                  <td className="py-2.5 px-2 text-center font-semibold tabular-nums whitespace-nowrap">
                    {e.count}x
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums whitespace-nowrap">{e.block}</td>
                  <td className="py-2.5 pl-3 font-mono whitespace-nowrap">
                    <button
                      onClick={() => handleCopy(e.tx, `tx-${e.id}`)}
                      className="inline-flex items-center gap-1 hover:text-blue-500"
                    >
                      {shortAddr(e.tx)}
                      {copiedKey === `tx-${e.id}` ? (
                        <Check className="h-3 w-3 text-emerald-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}