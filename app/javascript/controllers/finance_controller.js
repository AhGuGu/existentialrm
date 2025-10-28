import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
  static targets = [
    "chart",
    "incomeSlider", "incomeInput",
    "expensesSlider", "expensesInput",
    "savingsSlider", "savingsInput",
    "number_of_yearsSlider", "number_of_yearsInput",
    "inflationSlider", "inflationInput"
  ];

  connect() {
    this.portfolioId = this.data.get("portfolio-id");
    this.userAge     = parseInt(this.data.get("user-age") || "0", 10); // NEW: read user age
    this.fetchAndInitialize();
  }

  async fetchAndInitialize() {
    if (this.portfolioId) {
      const insuranceData = await this.fetchInsuranceData();
      const bondData      = await this.fetchBondData();
      const notesData     = await this.fetchStructuredNotesData();
      this.insuranceData  = insuranceData;
      this.bondData       = bondData;
      this.notesData      = notesData;
    } else {
      this.insuranceData = [];
      this.bondData      = [];
      this.notesData     = [];
    }
    this.initializeChart();
  }

  async fetchBondData() {
    if (!this.portfolioId) return Promise.resolve([]);
    return fetch(`/portfolios/${this.portfolioId}/bonds.json`)
      .then(r => r.json())
      .catch(e => { console.error("Error fetching bond data:", e); return []; });
  }

  updateChart(event) {
    if (event) event.preventDefault();
    this.syncValues(event.target);
    this.initializeChart();
  }

  syncValues(target) {
    if (target && target.name) {
      const match = target.name.match(/\[(.*?)\]/);
      let targetName = match ? match[1] : target.name;
      const suffix = target.type === "range" ? "Input" : "Slider";
      if (this[`${targetName}${suffix}Target`]) {
        this[`${targetName}${suffix}Target`].value = target.value;
      } else {
        console.error(`No target found for ${targetName}${suffix}`);
      }
    } else {
      console.error("Target or target name is undefined");
    }
  }

  // Sum all structured note payouts by year (points = years+1)
calculateStructuredNotesPayoutsPerYear(points) {
  const totals = new Array(points).fill(0);
  (this.notesData || []).forEach(note => {
    const series = this.calculateSingleNotePayoutsPerYear(note, points);
    for (let i = 0; i < points; i++) totals[i] += series[i] || 0;
  });
  return totals;
}

// Per note: distribute monthly payout across years (tenor months)
calculateSingleNotePayoutsPerYear(note, points) {
  const payouts = new Array(points).fill(0);
  const capital = parseFloat(note.capital || 0);
  const annualP = parseFloat(note.payout_percentage || 0) / 100;

  if (capital <= 0 || annualP <= 0) return payouts;

  // Convert annual payout % to monthly payout
  const monthlyPayout = (capital * annualP) / 12.0;
  // 12 months per year — aggregate into yearly points
  const yearlyPayout = monthlyPayout * 12; // simple model: constant across years

  for (let i = 0; i < points; i++) payouts[i] = yearlyPayout;
  return payouts;
}

createStructuredNoteDatasets(notes, points) {
  return (notes || []).map((note, idx) => ({
    label: (note.name && note.name.length ? note.name : `Structured Note #${note.id || idx+1}`),
    data: this.calculateSingleNotePayoutsPerYear(note, points),
    borderColor: this.getRandomColor(),
    fill: false,
    tension: 0.1
  }));
}


  initializeChart() {
    const ctx = this.chartTarget.getContext("2d");
    const financialData     = this.calculateChartData();                    // length = years + 1
    const insuranceDatasets = this.createInsuranceDatasets(this.insuranceData, financialData.length);
    const bondDatasets      = this.createBondDatasets(this.bondData,      financialData.length);
    const notesDatasets     = this.createStructuredNoteDatasets(this.notesData, financialData.length);

    if (this.financeChart) this.financeChart.destroy();
    this.financeChart = new Chart(ctx, this.chartConfig(
   financialData,
   [...insuranceDatasets, ...bondDatasets, ...notesDatasets]
 ));
  }

  chartConfig(financialData, combinedDatasets) {
    return {
      type: "line",
      data: {
        labels: this.generateLabels(financialData.length), // NEW: labels aligned to data length
        datasets: [
          { label: "Financial Projection", data: financialData, borderColor: "rgb(75, 192, 192)", tension: 0.1 },
          ...combinedDatasets
        ]
      },
      options: this.chartOptions()
    };
  }

  // NEW: label from current user's age
  generateLabels(len) {
    const startAge = Number.isFinite(this.userAge) ? this.userAge : 0;
    return Array.from({ length: len }, (_, i) => `Age ${startAge + i}`);
  }

  // FIXED: return exactly years+1 points (Age N ... Age N+years)
  calculateChartData() {
    const years         = parseInt(this.number_of_yearsInputTarget.value || "0", 10);
    const income        = parseFloat(this.incomeInputTarget.value || "0");
    const baseExpenses  = parseFloat(this.expensesInputTarget.value || "0");
    const savings       = parseFloat(this.savingsInputTarget.value || "0");
    const inflationRate = parseFloat(this.inflationInputTarget.value || "0") / 100;

    const points = years + 1; // index 0..years
    const insurancePayoutsPerYear = this.calculateTotalInsurancePayoutsPerYear(points);
    const notePayoutsPerYear      = this.calculateStructuredNotesPayoutsPerYear(points);

    let currentSavings = savings;
    const data = [];
    for (let year = 0; year <= years; year++) {
      if (year === 0) {                // initial point = starting savings at current age
        data.push(currentSavings);
        continue;
      }
      const inflatedExpenses = baseExpenses * Math.pow(1 + inflationRate, year - 1);
       const netIncome = income - inflatedExpenses
                   + (insurancePayoutsPerYear[year] || 0)
                   + (notePayoutsPerYear[year]      || 0);
      currentSavings += netIncome;
      data.push(currentSavings);
    }
    return data;
  }

  calculateTotalInsurancePayoutsPerYear(points) {
    const valid = Math.max(parseInt(points) || 0, 1);
    const payoutsPerYear = new Array(valid).fill(0);
    this.insuranceData.forEach(insurance => {
      const series = this.calculateInsurancePayoutsOverTime(insurance, valid);
      for (let i = 0; i < valid; i++) payoutsPerYear[i] += series[i] || 0;
    });
    return payoutsPerYear;
  }

  createInsuranceDatasets(insurances, points) {
    return insurances.map(insurance => ({
      label: insurance.name,
      data: this.calculateInsurancePayoutsOverTime(insurance, points),
      borderColor: this.getRandomColor(),
      fill: false,
      tension: 0.1
    }));
  }

  calculateInsurancePayoutsOverTime(insurance, points) {
    const payouts = new Array(points).fill(0);
    const payoutStartYear = insurance.payout_start ? new Date(insurance.payout_start).getFullYear() : null;
    const currentYear     = new Date().getFullYear();
    const startOffset     = payoutStartYear != null ? (payoutStartYear - currentYear) : Infinity;
    const duration        = parseInt(insurance.payout_duration || 0, 10);
    const amount          = parseFloat(insurance.payout_amount || 0);

    for (let i = 0; i < points; i++) {
      if (i >= startOffset && i < startOffset + duration) payouts[i] = amount;
    }
    return payouts;
  }

  createBondDatasets(bonds, points) {
    return bonds.map(bond => ({
      label: `${bond.name} Coupon Payouts`,
      data: this.calculateBondPayoutsOverTime(bond, points),
      borderColor: this.getRandomColor(),
      fill: false,
      tension: 0.1
    }));
  }

  // Map half-year coupons into the nearest year index so the series length == points
  calculateBondPayoutsOverTime(bond, points) {
    const out = new Array(points).fill(0);
    const nowYear   = new Date().getFullYear();
    const startYear = new Date(bond.start_date).getFullYear();
    const endYear   = new Date(bond.maturity_date).getFullYear();
    const nominal   = parseFloat(bond.norminal_amount || 0);
    const couponPct = parseFloat(bond.coupon_amount || 0); // annual %

    for (let y = startYear; y <= endYear; y++) {
      const halfCoupon = nominal * (couponPct / 100) / 2.0;
      const i0 = y - nowYear;     // first half ~ current index
      const i1 = y - nowYear + 1; // second half ~ next index
      if (i0 >= 0 && i0 < points) out[i0] += halfCoupon;
      if (i1 >= 0 && i1 < points) out[i1] += halfCoupon;
    }
    return out;
  }

  fetchInsuranceData() {
    if (!this.portfolioId) return Promise.resolve([]);
    return fetch(`/portfolios/${this.portfolioId}/insurances.json`)
      .then(response => response.json())
      .catch(error => { console.error("Error fetching insurance data:", error); return []; });
  }

  fetchStructuredNotesData() {
  if (!this.portfolioId) return Promise.resolve([]);
  return fetch(`/portfolios/${this.portfolioId}/structured_notes.json`)
    .then(r => r.json())
    .catch(e => { console.error("Error fetching structured notes:", e); return []; });
}


  getRandomColor() {
    return `#${Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0')}`;
  }

  chartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          border: { color: "white" },
          grid:   { color: "gray"  },
          ticks:  { color: "white" }
        },
        x: {
          border: { color: "white" },
          grid:   { color: "gray"  },
          ticks:  { color: "white" }
        }
      }
    };
  }
}
