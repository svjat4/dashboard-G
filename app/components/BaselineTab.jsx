"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileSearch,
  Layers,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BASELINE_COMPARISON } from "../lib/constants";

const FOCUS_ICONS = [
  Sparkles,
  Layers,
  FileSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Layers,
];

export default function BaselineTab({
  ablationData = [],
  paperBaselineChart = [],
  darkMode,
  t,
}) {
  const [focusedIdx, setFocusedIdx] = useState(null);
  const [linkedMetric, setLinkedMetric] = useState(null);

  const activePaperKey = useMemo(() => {
    if (!linkedMetric) return null;
    if (linkedMetric.includes("ROC-AUC")) return "ROC-AUC";
    if (linkedMetric.includes("AP")) return "F1-Score";
    return null;
  }, [linkedMetric]);

  const linkedDetail = useMemo(() => {
    if (!linkedMetric) return null;
    const thesisItem = ablationData.find((d) => d.metrik === linkedMetric);
    const paperGraphSage = paperBaselineChart.find((d) => d.model.includes("GraphSAGE"));
    if (!thesisItem || !paperGraphSage) return null;

    const thesisVal = Number(thesisItem.Heterogen || 0);
    const homogenVal = Number(thesisItem.Homogen || 0);
    const paperVal = Number(paperGraphSage[activePaperKey] || 0);
    const deltaHomogen = (thesisVal - homogenVal) * 100;
    const deltaPaper = (thesisVal - paperVal) * 100;

    let insight = "";
    if (linkedMetric === "Cold-Start AP") {
      insight =
        "Average Precision (AP) pada skenario dompet baru/burner tanpa jejak data latih. Model Heterogen unggul +6,13% dibanding Homogen pada uji kronologis yang identik, dan bahkan melampaui F1-Score GraphSAGE paper (0,6389).";
    } else if (linkedMetric === "Cold-Start ROC-AUC") {
      insight =
        "Pada uji bebas data leakage (0%), model Homogen anjlok mendekati tebakan acak (0,4878). Representasi Heterogen mendongkrak kemampuan deteksi menjadi 0,6475 (+15,97%). Angka paper (0,8202) lebih tinggi karena menggunakan 5-Fold CV acak pada graf statis.";
    } else if (linkedMetric === "Recurring ROC-AUC") {
      insight =
        "Untuk entitas berulang yang sudah memiliki histori pada data latih, model Homogen sedikit lebih tinggi karena fokus menghafal pola lokal. Model Heterogen mengorbankan sedikit skor recurring demi generalisasi yang jauh lebih baik pada node Cold-Start.";
    }

    return {
      metrik: linkedMetric,
      paperMetrik: activePaperKey,
      thesisVal,
      homogenVal,
      paperVal,
      deltaHomogen,
      deltaPaper,
      insight,
    };
  }, [linkedMetric, activePaperKey, ablationData, paperBaselineChart]);

  const handleToggleMetric = (metrikName) => {
    setLinkedMetric((prev) => (prev === metrikName ? null : metrikName));
  };

  const handleSelectCard = (idx) => {
    setFocusedIdx((prev) => (prev === idx ? null : idx));
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setFocusedIdx((prev) =>
      prev === null ? 0 : (prev - 1 + BASELINE_COMPARISON.length) % BASELINE_COMPARISON.length
    );
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setFocusedIdx((prev) => (prev === null ? 0 : (prev + 1) % BASELINE_COMPARISON.length));
  };

  const isCardFocused = focusedIdx !== null;
  const focusedItem = isCardFocused ? BASELINE_COMPARISON[focusedIdx] : null;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* TOMBOL PILIH METRIK SINKRON */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm sm:text-base font-semibold">
            Evaluasi Model & Perbandingan Sinkron
          </h2>
          <p className={`text-[11px] sm:text-xs ${t.muted}`}>
            Ketuk salah satu metrik di bawah (atau bar di grafik kiri) — grafik baseline di kanan akan otomatis ikut menyorot pembandingnya.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {["Cold-Start ROC-AUC", "Cold-Start AP", "Recurring ROC-AUC"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleToggleMetric(m)}
              className={`rounded-full px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-medium border transition ${
                linkedMetric === m
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : `${t.border} ${t.sub} ${darkMode ? "hover:bg-[#1F2937]" : "hover:bg-slate-100"}`
              }`}
            >
              {m}
            </button>
          ))}
          {linkedMetric && (
            <button
              type="button"
              onClick={() => setLinkedMetric(null)}
              className={`rounded-full p-1 border ${t.border} ${t.muted} hover:text-blue-500`}
              title="Reset Sorotan"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2 CHART BERDAMPINGAN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* CHART KIRI */}
        <div
          className={`rounded-xl border ${
            linkedMetric ? "border-blue-500/60 shadow-lg shadow-blue-500/10" : t.border
          } ${t.surface} p-3.5 sm:p-5 transition-all`}
        >
          <h2 className="text-sm sm:text-base font-semibold">
            Ablation Study Tesis (0% Data Leakage)
          </h2>
          <p className={`text-[11px] sm:text-xs ${t.muted} mt-0.5 mb-3 sm:mb-4`}>
            Klik bar untuk menyandingkan langsung dengan grafik kanan
          </p>
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ablationData}
                margin={{ top: 20, right: 8, left: -18, bottom: 24 }}
                onClick={(state) => {
                  if (state?.activeLabel) handleToggleMetric(state.activeLabel);
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} />
                <XAxis
                  dataKey="metrik"
                  tick={{ fill: t.chartTick, fontSize: 10 }}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={48}
                />
                <YAxis domain={[0, 1]} tick={{ fill: t.chartTick, fontSize: 10 }} />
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
                <Legend wrapperStyle={{ fontSize: "11px", color: t.tooltipText, paddingTop: "6px" }} />
                <Bar
                  dataKey="Homogen"
                  name="GraphSAGE Homogen"
                  fill="#64748B"
                  radius={[4, 4, 0, 0]}
                  className="cursor-pointer"
                  label={{ position: "top", fill: t.tooltipText, fontSize: 9 }}
                />
                <Bar
                  dataKey="Heterogen"
                  name="GraphSAGE Heterogen"
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                  className="cursor-pointer"
                  label={{ position: "top", fill: t.tooltipText, fontSize: 9, fontWeight: 600 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART KANAN */}
        <div
          className={`rounded-xl border ${
            activePaperKey ? "border-emerald-500/60 shadow-lg shadow-emerald-500/10" : t.border
          } ${t.surface} p-3.5 sm:p-5 transition-all`}
        >
          <div className="flex items-start justify-between gap-2 mb-3 sm:mb-4">
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-semibold">
                Paper Baseline: Mahmood & Mahmood (2026)
              </h2>
              <p className={`text-[11px] sm:text-xs ${t.muted} mt-0.5`}>
                {activePaperKey
                  ? `Menyorot pembanding: ${activePaperKey} (5-Fold CV statis)`
                  : "ROC-AUC, F1-Score, & Accuracy pada 5-Fold CV statis"}
              </p>
            </div>
            {activePaperKey && (
              <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 shrink-0">
                Tersinkron
              </span>
            )}
          </div>
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={paperBaselineChart}
                margin={{ top: 20, right: 8, left: -18, bottom: 24 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} />
                <XAxis
                  dataKey="model"
                  tick={{ fill: t.chartTick, fontSize: 10 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={48}
                />
                <YAxis domain={[0, 1]} tick={{ fill: t.chartTick, fontSize: 10 }} />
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
                <Legend wrapperStyle={{ fontSize: "11px", color: t.tooltipText, paddingTop: "6px" }} />
                <Bar
                  dataKey="ROC-AUC"
                  fill="#10B981"
                  radius={[4, 4, 0, 0]}
                  fillOpacity={!activePaperKey || activePaperKey === "ROC-AUC" ? 1 : 0.18}
                  label={
                    activePaperKey === "ROC-AUC"
                      ? { position: "top", fill: t.tooltipText, fontSize: 9, fontWeight: 600 }
                      : false
                  }
                />
                <Bar
                  dataKey="F1-Score"
                  fill="#F59E0B"
                  radius={[4, 4, 0, 0]}
                  fillOpacity={!activePaperKey || activePaperKey === "F1-Score" ? 1 : 0.18}
                  label={
                    activePaperKey === "F1-Score"
                      ? { position: "top", fill: t.tooltipText, fontSize: 9, fontWeight: 600 }
                      : false
                  }
                />
                <Bar
                  dataKey="Accuracy"
                  fill="#6366F1"
                  radius={[4, 4, 0, 0]}
                  fillOpacity={!activePaperKey ? 1 : 0.15}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* BANNER KESIMPULAN DETAIL */}
      {linkedDetail && (
        <div
          className={`rounded-2xl border border-blue-500/40 ${t.surface} p-3.5 sm:p-5 shadow-xl shadow-blue-500/10 space-y-3.5 sm:space-y-4 transition-all duration-300`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-blue-500/20 pb-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center rounded-full bg-blue-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-400 border border-blue-500/30">
                  Pembanding Aktif
                </span>
                <span className={`text-[10px] sm:text-[11px] ${t.muted}`}>
                  Tesis (0% Leakage) vs. Paper Baseline (5-Fold CV Statis)
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-blue-400 leading-snug">
                {linkedDetail.metrik}{" "}
                <span className={`font-normal ${t.muted}`}>disandingkan dengan</span>{" "}
                {linkedDetail.paperMetrik} (GraphSAGE Paper)
              </h3>
            </div>
            <button
              onClick={() => setLinkedMetric(null)}
              className="self-start sm:self-center inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-medium text-white hover:bg-blue-700 transition shrink-0"
            >
              <X className="h-3.5 w-3.5" /> Tutup Pembanding
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-3.5">
            <div className="rounded-xl border border-blue-500/40 bg-blue-500/10 p-3.5 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                  Model Usulan
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${
                    linkedDetail.deltaHomogen >= 0
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-amber-500/20 text-amber-400"
                  }`}
                >
                  {linkedDetail.deltaHomogen >= 0 ? "+" : ""}
                  {linkedDetail.deltaHomogen.toFixed(2)}%
                </span>
              </div>
              <div className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-bold tabular-nums text-blue-400">
                {linkedDetail.thesisVal.toFixed(4)}
              </div>
              <p className={`mt-1 text-[11px] sm:text-xs ${t.muted}`}>
                Heterogeneous GraphSAGE · Uji kronologis
              </p>
            </div>

            <div className={`rounded-xl border ${t.border} ${t.surfaceAlt} p-3.5 sm:p-4`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider ${t.muted}`}>
                  Baseline Homogen
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium whitespace-nowrap ${t.surface} ${t.muted} border ${t.border}`}
                >
                  0% Leakage
                </span>
              </div>
              <div className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-bold tabular-nums">
                {linkedDetail.homogenVal.toFixed(4)}
              </div>
              <p className={`mt-1 text-[11px] sm:text-xs ${t.muted}`}>
                GraphSAGE Homogen · Kondisi uji identik
              </p>
            </div>

            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                  Paper 2026 ({linkedDetail.paperMetrik})
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${
                    linkedDetail.deltaPaper >= 0
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-slate-500/20 text-slate-300"
                  }`}
                >
                  {linkedDetail.deltaPaper >= 0 ? "+" : ""}
                  {linkedDetail.deltaPaper.toFixed(2)}%
                </span>
              </div>
              <div className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-bold tabular-nums text-amber-400">
                {linkedDetail.paperVal.toFixed(4)}
              </div>
              <p className={`mt-1 text-[11px] sm:text-xs ${t.muted}`}>
                Mahmood & Mahmood (2026) · 5-Fold CV Statis
              </p>
            </div>
          </div>

          <div
            className={`rounded-xl border ${t.border} ${t.surfaceAlt} px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-relaxed`}
          >
            <span className="font-semibold text-blue-400 mr-1.5">Interpretasi Sidang:</span>
            <span className={t.sub}>{linkedDetail.insight}</span>
          </div>
        </div>
      )}

      {/* HEADER KARTU PERBANDINGAN */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pt-1 sm:pt-2">
        <div>
          <h2 className="text-sm sm:text-base font-semibold flex items-center gap-2">
            <FileSearch className="h-4 w-4 text-blue-500 shrink-0" />
            Perbandingan Interaktif vs. Mahmood & Mahmood (2026)
          </h2>
          <p className={`text-[11px] sm:text-xs ${t.muted}`}>
            Ketuk salah satu kartu aspek di bawah untuk masuk ke{" "}
            <strong className={t.text}>Mode Fokus Perbandingan</strong>.
          </p>
        </div>
        {isCardFocused && (
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <button
              onClick={handlePrev}
              className={`inline-flex items-center gap-1 rounded-lg border ${t.border} px-2.5 py-1.5 text-xs font-medium ${t.btnGhost}`}
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              onClick={handleNext}
              className={`inline-flex items-center gap-1 rounded-lg border ${t.border} px-2.5 py-1.5 text-xs font-medium ${t.btnGhost}`}
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setFocusedIdx(null)}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition"
            >
              <X className="h-3.5 w-3.5" /> Tutup Fokus
            </button>
          </div>
        )}
      </div>

      {/* PANEL SPOTLIGHT KARTU */}
      {isCardFocused && focusedItem && (
        <div
          className={`rounded-2xl border-2 border-blue-500/80 ${t.surface} p-4 sm:p-6 shadow-2xl shadow-blue-500/20`}
        >
          <div className="mb-3 sm:mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3 py-1 text-[11px] sm:text-xs font-semibold text-blue-400 border border-blue-500/30">
              Fokus {focusedIdx + 1} / {BASELINE_COMPARISON.length} · {focusedItem.aspek}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div className={`rounded-xl border ${t.border} ${t.surfaceAlt} p-4 sm:p-5`}>
              <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-amber-500 mb-1.5 sm:mb-2">
                Baseline · Mahmood & Mahmood (2026)
              </div>
              <p className={`text-xs sm:text-base leading-relaxed ${t.sub}`}>
                {focusedItem.baseline}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 sm:p-5">
              <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-emerald-400 mb-1.5 sm:mb-2">
                Usulan Tesis · Heterogeneous GraphSAGE
              </div>
              <p className="text-xs sm:text-base font-medium leading-relaxed">
                {focusedItem.tesis}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* GRID KARTU PERBANDINGAN */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 py-1">
        {BASELINE_COMPARISON.map((row, idx) => {
          const Icon = FOCUS_ICONS[idx % FOCUS_ICONS.length];
          const isSelected = focusedIdx === idx;
          const isDimmed = isCardFocused && !isSelected;

          return (
            <button
              key={row.aspek}
              type="button"
              onClick={() => handleSelectCard(idx)}
              className={`text-left rounded-xl border p-4 sm:p-5 transition-all duration-300 ease-out cursor-pointer focus:outline-none ${
                isSelected
                  ? `z-10 sm:scale-[1.04] border-blue-500 ${t.surface} shadow-xl shadow-blue-500/20 ring-2 ring-blue-500/40`
                  : isDimmed
                  ? `scale-[0.98] sm:scale-[0.94] opacity-40 blur-[0.4px] ${t.border} ${t.surfaceAlt} hover:opacity-75 sm:hover:scale-[0.97]`
                  : `scale-100 opacity-100 ${t.border} ${t.surface} hover:-translate-y-0.5 hover:border-blue-500/50`
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                  <Icon className={`h-4 w-4 shrink-0 ${isSelected ? "text-blue-400" : "text-slate-400"}`} />
                  {row.aspek}
                </span>
                {isSelected && (
                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white shrink-0">
                    Aktif
                  </span>
                )}
              </div>
              <div className="space-y-2.5 text-xs">
                <div>
                  <span className={`block text-[10px] uppercase tracking-wider font-semibold ${t.muted}`}>
                    Baseline 2026
                  </span>
                  <p className={`${t.muted} line-clamp-2 mt-0.5`}>{row.baseline}</p>
                </div>
                <div className={`pt-2 border-t ${t.border}`}>
                  <span className="block text-[10px] uppercase tracking-wider font-semibold text-emerald-500">
                    Tesis Anda
                  </span>
                  <p className={`font-medium line-clamp-2 mt-0.5 ${t.text}`}>{row.tesis}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}