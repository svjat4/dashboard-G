export const BASELINE_COMPARISON = [
  {
    aspek: "Tujuan Utama",
    baseline: "Deteksi anomali transaksi biner (Normal vs. Anomali)",
    tesis: "Rekonstruksi transaksi obfuskasi DeFi & atribusi titik keluar CEX",
  },
  {
    aspek: "Representasi Graf",
    baseline: "Graf berarah homogen (Address → Address, bobot Value ETH)",
    tesis: "Graf heterogen (EOA, Smart Contract/Relay, Protokol DeFi, dan CEX)",
  },
  {
    aspek: "Cakupan Data",
    baseline: "10.000 transaksi Ethereum (14 jam, Etherscan API), 2.898 alamat unik",
    tesis: "19.102 alamat unik (hasil_deteksi_exchange.csv) & Top-50 relasi forensik",
  },
  {
    aspek: "Skema Evaluasi",
    baseline: "5-Fold Cross-Validation (acak) pada graf statis",
    tesis: "Pemisahan kronologis & skoring keterlacakan multi-hop",
  },
  {
    aspek: "Pelabelan / Validasi",
    baseline: "Heuristik statistik (>3σ nilai/fee, >persentil ke-99 frekuensi)",
    tesis: "Skor keterlacakan relasi & atribusi CEX ber-KYC (Coinbase, Gate.io, Bybit)",
  },
  {
    aspek: "Performa Utama",
    baseline: "GraphSAGE Homogen: Acc 82,32%, Prec 0,8725, Rec 0,5053, F1 0,6389, ROC-AUC 0,8202",
    tesis: "Skor keterlacakan Top-50: 0,9998 – 0,9999 & 96 alamat CEX/Sweep terdeteksi",
  },
  {
    aspek: "Transparansi / XAI",
    baseline: "LIME (feature-level: out_value_mean, out_value_sum, out_value_std, balance)",
    tesis: "Rekonstruksi subgraf bukti forensik (path-level: relay → DeFi → CEX Exit)",
  },
];

export const CATEGORY_COLORS = {
  Protocol: { fill: "#3B82F6", bg: "bg-blue-500/15", text: "text-blue-400", lightText: "text-blue-700", border: "border-blue-500/30" },
  SC_Relay: { fill: "#8B5CF6", bg: "bg-violet-500/15", text: "text-violet-400", lightText: "text-violet-700", border: "border-violet-500/30" },
  Non_CEX: { fill: "#64748B", bg: "bg-slate-500/15", text: "text-slate-300", lightText: "text-slate-700", border: "border-slate-500/30" },
  Sweep_CEX: { fill: "#F59E0B", bg: "bg-amber-500/15", text: "text-amber-400", lightText: "text-amber-700", border: "border-amber-500/30" },
};

export const EXCHANGE_PALETTE = {
  "Unlabeled CEX": "#F59E0B",
  Coinbase: "#2563EB",
  "Gate.io": "#10B981",
  Bybit: "#8B5CF6",
  Binance: "#EAB308",
  Indodax: "#14B8A6",
};

export const formatNum = (n) => new Intl.NumberFormat("id-ID").format(n || 0);
export const shortAddr = (addr) =>
  addr && addr.length > 14 ? `${addr.slice(0, 8)}...${addr.slice(-6)}` : addr || "-";