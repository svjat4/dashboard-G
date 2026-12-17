"use client";

import React from "react";
import { Database, Network, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNum } from "../lib/constants";

export default function OverviewTab({
  exchangeRows,
  totalCexSweep,
  top50Rows,
  uniqueTxCount,
  graphEdges,
  scoreStats,
  exchangeBreakdown,
  kategoriFlow,
  statusBreakdown,
  darkMode,
  t,
}) {
  const kpis = [
    {
      label: "Total Alamat",
      value: formatNum(exchangeRows.length),
      sub: "hasil_deteksi_exchange.csv",
      icon: Database,
      accent: "text-blue-500",
    },
    {
      label: "Alamat CEX / Sweep",
      value: formatNum(totalCexSweep),
      sub: "Hot + Deposit + Sweep",
      icon: ShieldAlert,
      accent: "text-amber-500",
    },
    {
      label: "Relasi Top-50",
      value: formatNum(top50Rows.length),
      sub: `${uniqueTxCount} Tx · ${graphEdges.length} Edges`,
      icon: Network,
      accent: "text-violet-500",
    },
    {
      label: "Skor Rata-rata",
      value: scoreStats.mean.toFixed(4).replace(".", ","),
      sub: `${scoreStats.min.toFixed(4)} – ${scoreStats.max.toFixed(4)}`,
      icon: ShieldCheck,
      accent: "text-emerald-500",
    },
  ];

  return (
    <>
      {/* KPI Cards (2 kolom di HP, 4 kolom di Desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className={`rounded-xl border ${t.border} ${t.surface} p-3.5 sm:p-5 transition ${t.cardHover}`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <span className={`text-[10px] sm:text-xs font-medium uppercase tracking-wide leading-tight ${t.muted}`}>
                  {kpi.label}
                </span>
                <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 ${kpi.accent}`} />
              </div>
              <div className="mt-1.5 sm:mt-2 text-xl sm:text-3xl font-bold tabular-nums">
                {kpi.value}
              </div>
              <div className={`mt-1 text-[10px] sm:text-xs ${t.muted} truncate`} title={kpi.sub}>
                {kpi.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className={`rounded-xl border ${t.border} ${t.surface} p-3.5 sm:p-5`}>
          <h2 className="text-sm sm:text-base font-semibold">
            Distribusi Alamat per Exchange ({totalCexSweep} Alamat)
          </h2>
          <p className={`text-[11px] sm:text-xs ${t.muted} mt-0.5 mb-3 sm:mb-4`}>
            Dirender langsung dari hasil_deteksi_exchange.csv
          </p>
          <div className="h-60 sm:h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={exchangeBreakdown}
                margin={{ top: 20, right: 8, left: -18, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: t.chartTick, fontSize: 10 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={44}
                />
                <YAxis tick={{ fill: t.chartTick, fontSize: 10 }} />
                <Tooltip
                  cursor={{ fill: darkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)" }}
                  contentStyle={{
                    backgroundColor: t.tooltipBg,
                    borderColor: t.tooltipBorder,
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: t.tooltipText,
                  }}
                  labelStyle={{ color: t.tooltipText, fontWeight: 600 }}
                  itemStyle={{ color: t.tooltipText }}
                  formatter={(val) => [`${val} alamat`, "Jumlah"]}
                />
                <Bar
                  dataKey="value"
                  radius={[6, 6, 0, 0]}
                  label={{
                    position: "top",
                    fill: t.tooltipText,
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                >
                  {exchangeBreakdown.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`rounded-xl border ${t.border} ${t.surface} p-3.5 sm:p-5`}>
          <h2 className="text-sm sm:text-base font-semibold">
            Aliran Entitas Top-50 (From vs. To)
          </h2>
          <p className={`text-[11px] sm:text-xs ${t.muted} mt-0.5 mb-3 sm:mb-4`}>
            Dirender langsung dari laporan_audit_forensik_top50_final.csv
          </p>
          <div className="h-60 sm:h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={kategoriFlow}
                margin={{ top: 20, right: 8, left: -18, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} />
                <XAxis
                  dataKey="kategori"
                  tick={{ fill: t.chartTick, fontSize: 10 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={44}
                />
                <YAxis tick={{ fill: t.chartTick, fontSize: 10 }} />
                <Tooltip
                  cursor={{ fill: darkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)" }}
                  contentStyle={{
                    backgroundColor: t.tooltipBg,
                    borderColor: t.tooltipBorder,
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: t.tooltipText,
                  }}
                  labelStyle={{ color: t.tooltipText, fontWeight: 600 }}
                  itemStyle={{ color: t.tooltipText }}
                />
                <Legend wrapperStyle={{ fontSize: "11px", color: t.tooltipText }} />
                <Bar dataKey="From" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="To" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Status Breakdown (2 kolom di HP, 5 kolom di Desktop) */}
      <div className={`rounded-xl border ${t.border} ${t.surface} p-3.5 sm:p-5`}>
        <h2 className="text-sm sm:text-base font-semibold">
          Rincian Status Deteksi Exchange ({formatNum(exchangeRows.length)} Alamat)
        </h2>
        <p className={`text-[11px] sm:text-xs ${t.muted} mt-0.5 mb-3 sm:mb-4`}>
          Seluruh kategori dari hasil_deteksi_exchange.csv
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-3">
          {statusBreakdown.map((s) => (
            <div key={s.name} className={`rounded-lg border ${t.border} ${t.surfaceAlt} p-3 sm:p-3.5`}>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span
                  className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: s.color }}
                />
                <span className={`text-[11px] sm:text-xs font-medium truncate ${t.sub}`}>
                  {s.short}
                </span>
              </div>
              <div className="mt-1.5 sm:mt-2 text-lg sm:text-xl font-bold tabular-nums">
                {formatNum(s.value)}
              </div>
              <div className={`text-[10px] sm:text-[11px] ${t.muted} tabular-nums`}>
                {((s.value / Math.max(exchangeRows.length, 1)) * 100).toFixed(2)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}