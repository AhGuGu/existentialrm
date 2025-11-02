// app/javascript/controllers/finance_controller.js
import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
 static targets = [
  "chart",
  "incomeSlider", "incomeInput",
  "expensesSlider", "expensesInput",
  "savingsSlider", "savingsInput",
  "number_of_yearsSlider", "number_of_yearsInput",
  "inflationSlider", "inflationInput",
  "extendPayouts" 
];

  connect() {
    this.portfolioId = this.data.get("portfolio-id");
    this.userAge     = parseInt(this.data.get("user-age") || "0", 10);
    this.fetchAndInitialize();
  }

  async fetchAndInitialize() {
    this.insuranceData      = [];
    this.structuredNotes    = [];
    this.bondData           = [];

    if (this.portfolioId) {
      [this.insuranceData, this.structuredNotes, this.bondData] = await Promise.all([
        this.fetchJSON(`/portfolios/${this.portfolioId}/insurances.json`),        // expected: [{name, payout_amount, payout_duration, payout_mode?, payout_start?}, ...]
        this.fetchJSON(`/portfolios/${this.portfolioId}/structured_notes.json`),  // expected: [{name, capital, payout_percentage, tenor?(months)}, ...]
        this.fetchJSON(`/portfolios/${this.portfolioId}/bonds.json`)              // expected: [{name, start_date, maturity_date, norminal_amount, coupon_amount}, ...]
      ]);
    }
    this.initializeChart();
  }

  async fetchJSON(url) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
      return await r.json();
    } catch (e) {
      console.error("Fetch failed:", url, e);
      return [];
    }
  }

  updateChart(event) {
    if (event) event.preventDefault();
    if (event?.target) this.syncValues(event.target);
    // ensure inflation non-negative
    if (this.inflationInputTarget && parseFloat(this.inflationInputTarget.value) < 0) {
      this.inflationInputTarget.value = 0;
      if (this.inflationSliderTarget) this.inflationSliderTarget.value = 0;
    }
    this.initializeChart();
  }

  syncValues(target) {
    if (!target?.name) return;
    const match = target.name.match(/\[(.*?)\]/);
    const key = match ? match[1] : target.name;
    const suffix = target.type === "range" ? "Input" : "Slider";
    const mate = this[`${key}${suffix}Target`];
    if (mate) mate.value = target.value;
  }

  initializeChart() {
    const ctx = this.chartTarget.getContext("2d");

    const financialData = this.calculateChartData(); // years+1 points
    const labels        = this.generateLabels(financialData.length);

    const datasets = [
      {
        label: "Financial Projection",
        data: financialData,
        borderColor: "#4fd1c5", // teal-ish
        tension: 0.1,
        fill: false
      },
      ...this.createInsuranceDatasets(financialData.length),
      ...this.createStructuredNoteDatasets(financialData.length),
      ...this.createBondDatasets(financialData.length)
    ];

    if (this.financeChart) this.financeChart.destroy();
    this.financeChart = new Chart(ctx, {
      type: "line",
      data: { labels, datasets },
      options: this.chartOptions()
    });
  }

  chartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#fff" } },
        tooltip: { mode: "index", intersect: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          min: 0,                        // never below 0
          ticks: { color: "#fff" },
          grid:  { color: "rgba(255,255,255,0.1)" }
        },
        x: {
          ticks: { color: "#fff" },
          grid:  { color: "rgba(255,255,255,0.1)" }
        }
      }
    };
  }

  // ===== Labels (Age-based) =====
  generateLabels(len) {
    const startAge = Number.isFinite(this.userAge) ? this.userAge : 0;
    return Array.from({ length: len }, (_, i) => `Age ${startAge + i}`);
  }

  // ===== Core calculation (adds insurance + structured notes + bonds) =====
  calculateChartData() {
    const years         = parseInt(this.number_of_yearsInputTarget.value || "0", 10);
    const income        = parseFloat(this.incomeInputTarget.value || "0");
    const baseExpenses  = parseFloat(this.expensesInputTarget.value || "0");
    const savings       = parseFloat(this.savingsInputTarget.value || "0");
    const inflationRate = Math.max(0, parseFloat(this.inflationInputTarget.value || "0")) / 100;

    const points = years + 1; // index 0..years

    // Per-year additive flows from investments
    const insurancePerYear = this.sumSeries([
      this.calculateInsurancePayoutsSeries(points)   // array length=points
    ], points);

    const structuredPerYear = this.sumSeries([
      this.calculateStructuredNotesSeries(points)    // array length=points
    ], points);

    const bondPerYear = this.sumSeries([
      this.calculateBondSeries(points)               // array length=points
    ], points);

    let currentSavings = savings;
    const data = [];
    for (let year = 0; year <= years; year++) {
      if (year === 0) {
        data.push(currentSavings); // initial point at current age
        continue;
      }
      const inflatedExpenses = baseExpenses * Math.pow(1 + inflationRate, year - 1);
      const extra = (insurancePerYear[year] || 0) + (structuredPerYear[year] || 0) + (bondPerYear[year] || 0);
      const netIncome = income - inflatedExpenses + extra;
      currentSavings = Math.max(0, currentSavings + netIncome); // clamp at 0 for display safety
      data.push(currentSavings);
    }
    return data;
  }

  sumSeries(seriesList, points) {
    const out = new Array(points).fill(0);
    for (const s of seriesList) {
      for (let i = 0; i < points; i++) out[i] += (s[i] || 0);
    }
    return out;
  }

  // ===== Insurance (per item AND aggregate) =====
  createInsuranceDatasets(points) {
    return (this.insuranceData || []).map((ins, idx) => ({
      label: ins.name || `Insurance #${idx + 1}`,
      data: this.insuranceToSeries(ins, points),
      borderColor: this.palette(idx),
      tension: 0.1,
      fill: false
    }));
  }

  calculateInsurancePayoutsSeries(points) {
    // Sum of all insurances
    const out = new Array(points).fill(0);
    (this.insuranceData || []).forEach((ins) => {
      const s = this.insuranceToSeries(ins, points);
      for (let i = 0; i < points; i++) out[i] += (s[i] || 0);
    });
    return out;
  }

  insuranceToSeries(ins, points) {
    // Yearly series, payouts start at Year 1
    const years = Math.max(0, parseInt(ins.payout_duration || 0, 10));
    const amt   = parseFloat(ins.payout_amount || 0);
    const mode  = (ins.payout_mode || "").toLowerCase();
    const perYear = mode === "monthly" ? amt * 12 : amt;

    const s = new Array(points).fill(0);
    const last = Math.min(points - 1, years);
    for (let y = 1; y <= last; y++) s[y] = perYear;

    // Optional: shift based on payout_start year (relative to current calendar year)
    if (ins.payout_start) {
      const currentYear = new Date().getFullYear();
      const startOffset = new Date(ins.payout_start).getFullYear() - currentYear;
      const shifted = new Array(points).fill(0);
      for (let y = 0; y < points; y++) {
        const ny = y + startOffset;
        if (ny >= 0 && ny < points) shifted[ny] += s[y];
      }
      return shifted;
    }
    return s;
  }

  // ===== Structured Notes (per item AND aggregate) =====
  createStructuredNoteDatasets(points) {
    return (this.structuredNotes || []).map((sn, idx) => ({
      label: sn.name ? `${sn.name} (SN)` : `Structured Note #${idx + 1}`,
      data: this.structuredNoteToSeries(sn, points),
      borderColor: this.palette(idx + 10),
      tension: 0.1,
      fill: false
    }));
  }

  calculateStructuredNotesSeries(points) {
    const out = new Array(points).fill(0);
    (this.structuredNotes || []).forEach((sn) => {
      const s = this.structuredNoteToSeries(sn, points);
      for (let i = 0; i < points; i++) out[i] += (s[i] || 0);
    });
    return out;
  }

  structuredNoteToSeries(sn, points) {
    // Only capital + annual payout% are saved.
    // Monthly payout = capital * (pct/100) / 12
    // Yearly aggregate = monthly * 12 = capital * (pct/100)
    // Start from Year 1 (Month 1 in monthly model).
    const capital = parseFloat(sn.capital || 0);
    const pct     = parseFloat(sn.payout_percentage || 0) / 100;
    const yearly  = capital * pct;

    // If a tenor (months) exists, cap the years; else assume perpetual (bounded by points-1)
    const months = parseInt(sn.tenor || 0, 10);
    const years  = months > 0 ? Math.ceil(months / 12) : (points - 1);

    const s = new Array(points).fill(0);
    const last = Math.min(points - 1, years);
    for (let y = 1; y <= last; y++) s[y] = yearly;
    return s;
  }

  // ===== Bonds (per item AND aggregate) =====
  createBondDatasets(points) {
    return (this.bondData || []).map((bond, idx) => ({
      label: `${bond.name || "Bond"} Coupons`,
      data: this.bondToSeries(bond, points),
      borderColor: this.palette(idx + 20),
      tension: 0.1,
      fill: false
    }));
  }

  calculateBondSeries(points) {
    const out = new Array(points).fill(0);
    (this.bondData || []).forEach((bond) => {
      const s = this.bondToSeries(bond, points);
      for (let i = 0; i < points; i++) out[i] += (s[i] || 0);
    });
    return out;
  }

  bondToSeries(bond, points) {
    // Map two half-year coupons into adjacent years
    const s = new Array(points).fill(0);
    if (!bond.start_date || !bond.maturity_date) return s;

    const nowYear   = new Date().getFullYear();
    const startYear = new Date(bond.start_date).getFullYear();
    const endYear   = new Date(bond.maturity_date).getFullYear();
    const nominal   = parseFloat(bond.norminal_amount || bond.nominal_amount || 0);
    const couponPct = parseFloat(bond.coupon_amount || 0); // annual %

    for (let y = startYear; y <= endYear; y++) {
      const half = nominal * (couponPct / 100) / 2.0;
      const i0 = y - nowYear;     // first half ~ current index
      const i1 = y - nowYear + 1; // second half ~ next index
      if (i0 >= 0 && i0 < points) s[i0] += half;
      if (i1 >= 0 && i1 < points) s[i1] += half;
    }
    return s;
  }

  // ===== Helpers =====
  palette(i) {
    const p = ["#60a5fa","#34d399","#f472b6","#fbbf24","#a78bfa","#4ade80","#f87171","#22d3ee","#c084fc","#f59e0b"];
    return p[i % p.length];
  }
}
