import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
  static targets = [
    "chart",
    "tenor", "capital", "putStrikePercentage", "priceInputs", "outcomeDisplay",
    "payoutPercentage", "underlying1StartPrice", "underlying2StartPrice",
    "underlying3StartPrice", "underlying4StartPrice", "monthlyPayoutDisplay", "underlyingName"
  ];

  connect() {
    this.initializeChart();
    this.tenorValueChanged();
    this.updateDatasetLabels();
    this.updateStrikeLines();
    this.addMonthlyPayoutDataset();
  }

  initializeChart() {
    const ctx = this.chartTarget.getContext('2d');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ["Month 0"],
        datasets: [
          { label: 'Underlying 1', borderColor: 'rgb(255, 99, 132)', tension: 0.1, data: [] },
          { label: 'Underlying 2', borderColor: 'rgb(54, 162, 235)', tension: 0.1, data: [] },
          { label: 'Underlying 3', borderColor: 'rgb(255, 206, 86)', tension: 0.1, data: [] },
          { label: 'Underlying 4', borderColor: 'rgb(75, 192, 192)', tension: 0.1, data: [] }
        ]
      },
      options: this.chartOptions()
    });
    this.updateChartData(); // seed Month 0
  }

  tenorValueChanged() {
    const tenor = parseInt(this.tenorTarget.value || 1, 10);
    this.addMonthlyPayoutDataset();
    this.generatePriceInputs(tenor);
    this.updateChartLabels(tenor);
    this.updateStrikeLines();
  }

  calculateOutcome() {
    const tenor = parseInt(this.tenorTarget.value || 1, 10);
    const capital = parseFloat(this.capitalTarget.value || 0);
    const putStrikePercentage = parseFloat(this.putStrikePercentageTarget.value || 0) / 100;

    let lowestPerformingStock = null;
    let lowestPriceRatio = Infinity;

    this.chart.data.datasets.forEach((dataset, index) => {
      const monthZeroPrice  = dataset.data[0];
      const lastMonthPrice  = dataset.data[tenor];
      const strikePrice     = monthZeroPrice * putStrikePercentage;

      if (!isFinite(monthZeroPrice) || !isFinite(lastMonthPrice)) return;

      if (lastMonthPrice < strikePrice) {
        const priceRatio = lastMonthPrice / monthZeroPrice;
        if (priceRatio < lowestPriceRatio) {
          lowestPriceRatio = priceRatio;
          lowestPerformingStock = index;
        }
      }
    });

    if (lowestPerformingStock !== null) {
      const ds = this.chart.data.datasets[lowestPerformingStock];
      const monthZeroPrice = ds.data[0];
      const conversionPrice = monthZeroPrice * putStrikePercentage;
      const convertedUnits = conversionPrice > 0 ? (capital / conversionPrice) : 0;
      this.outcomeDisplayTarget.textContent =
        `Conversion occurred to stock ${lowestPerformingStock + 1}. Units received: ${convertedUnits.toFixed(2)}`;
    } else {
      this.outcomeDisplayTarget.textContent = "No conversion occurred.";
    }
    this.updateStrikeLines();
  }

generatePriceInputs(tenor) {
  // Clear all stock rows
  const rows = this.priceInputsTarget.querySelectorAll('[data-stock-row]');
  rows.forEach(row => (row.innerHTML = ''));

  // For each month, append a small input block horizontally into each stock row
  for (let month = 0; month <= tenor; month++) {
    for (let stock = 1; stock <= 4; stock++) {
      const row = this.priceInputsTarget.querySelector(`[data-stock-row="${stock}"]`);
      if (!row) continue;

      // Horizontal cell (fixed narrow width so many months fit in a row)
      const cell = document.createElement('div');
      cell.className = 'inline-flex flex-col w-28'; // ~112px

      const label = document.createElement('label');
      label.className = 'text-[11px] text-gray-400 mb-1';
      label.textContent = `Month ${month}`;

      const input = document.createElement('input');
      input.type = 'number';
      input.step = '0.01';
      input.min = '0';
      input.placeholder = month === 0 ? 'Start' : 'Price';
      input.className = 'w-full bg-gray-100 text-gray-700 border border-gray-200 rounded p-1 text-sm focus:outline-none focus:bg-white focus:border-gray-500';
      input.dataset.month = month;
      input.dataset.stock = stock;
      input.addEventListener('input', (event) => this.updateStockPrice(event));

      cell.appendChild(label);
      cell.appendChild(input);
      row.appendChild(cell);
    }
  }
}

addMonthlyPayoutDataset() {
  if (!this.chart) return;

  const tenor   = Math.max(1, parseInt(this.tenorTarget?.value || "1", 10));
  const capital = parseFloat(this.capitalTarget?.value || "0");
  const pct     = parseFloat(this.payoutPercentageTarget?.value || "0");
  const monthly = (capital * (pct / 100)) / 12.0;

  const points = tenor + 1; // Month 0..tenor
  // Labels aligned to points
  this.chart.data.labels = Array.from({ length: points }, (_, i) => `Month ${i}`);

  // Build series: Month 0 = 0, Month 1..tenor = monthly
  const series = Array(points).fill(0);
  for (let i = 1; i <= tenor; i++) series[i] = monthly;

  // Remove old Monthly Payout dataset (if present)
  this.chart.data.datasets = (this.chart.data.datasets || []).filter(ds => ds._isMonthlyPayout !== true);

  // Push the new one
  this.chart.data.datasets.push({
    label: "Monthly Payout",
    data: series,
    borderColor: "#22d3ee",
    borderWidth: 2,
    pointRadius: 0,
    tension: 0,
    fill: false,
    borderDash: [4, 3],
    _isMonthlyPayout: true
  });

  this.chart.update();
}
  updateStockPrice(event) {
    const month = parseInt(event.target.dataset.month, 10);
    const stock = parseInt(event.target.dataset.stock, 10);
    const price = Math.max(0, parseFloat(event.target.value || 0)); // clamp to ≥ 0
    const idx = stock - 1;

    // ensure array length
    const tenor = parseInt(this.tenorTarget.value || 1, 10);
    this.chart.data.datasets[idx].data.length = tenor + 1;
    this.chart.data.datasets[idx].data[month] = price;

    this.chart.update();
    if (month === tenor) this.calculateOutcome();
    this.updateStrikeLines();
  }

  updateChartLabels(tenor) {
    this.chart.data.labels = Array.from({ length: tenor + 1 }, (_, i) => `Month ${i}`);
    // ensure each dataset has tenor+1 slots
    this.chart.data.datasets.forEach(ds => { ds.data.length = tenor + 1; });
    this.chart.update();
    this.updateStrikeLines();
  }

  updateChartData() {
    this.chart.data.datasets.forEach((dataset, index) => {
      const startPrice = parseFloat(this[`underlying${index + 1}StartPriceTarget`].value || 0);
      dataset.data = [Math.max(0, startPrice)];
    });
    this.chart.update();
    this.updateStrikeLines();
  }

  calculateMonthlyPayout() {
    const capital = parseFloat(this.capitalTarget.value || 0);
    const annualPayoutPercentage = parseFloat(this.payoutPercentageTarget.value || 0);
    const monthlyPayout = (capital * annualPayoutPercentage / 100) / 12;
    this.monthlyPayoutDisplayTarget.textContent = `Monthly Payout: $${monthlyPayout.toFixed(2)}`;
    this.addMonthlyPayoutDataset();
  }

  updateStrikeLines() {
  if (!this.chart) return;

  const tenor = parseInt(this.tenorTarget.value || 1, 10);
  const points = Math.max(1, (tenor || 1) + 1); // Month 0..tenor
  const strikePct = Math.max(0, parseFloat(this.putStrikePercentageTarget.value || 0)) / 100;
  const names = this.getUnderlyingNames();

  // Read current Month 0 prices from each underlying dataset.
  const startPrices = this.chart.data.datasets.slice(0, 4).map(ds => parseFloat(ds.data?.[0] || 0));

  // Build four dashed strike datasets, one for each underlying.
  const strikeDatasets = startPrices.map((p0, i) =>
  this.buildStrikeDataset(i, names[i], p0 * strikePct, points)
  );

  // Keep only the first 4 (your underlying) datasets, then append the strike datasets.
  const base = this.chart.data.datasets.slice(0, 4);
  this.chart.data.datasets = [...base, ...strikeDatasets];

  // Make sure labels length is correct
  if (!this.chart.data.labels || this.chart.data.labels.length !== points) {
    this.chart.data.labels = Array.from({ length: points }, (_, i) => `Month ${i}`);
  }
this.addMonthlyPayoutDataset();
  this.chart.update();
}

// Create a single dashed strike dataset for the given underlying index.

  buildStrikeDataset(uindex, name, yValue, points) {
  const data = Array(points).fill(Math.max(0, yValue)); // flat line across tenor
  const color = this.strikeColorFor(uindex + 1);

  return {
    label: `${name || `Underlying ${uindex + 1}`} Strike`,
    data,
    borderColor: color,
    borderDash: [6, 4],
    borderWidth: 1.5,
    pointRadius: 0,
    fill: false,
    tension: 0,
    _isStrike: true,  // internal flags used in updateDatasetLabels
   _uindex:  uindex
  };
}

// Read current names in order; fallback to "Underlying N"
getUnderlyingNames() {
  const names = [];
  // underlyingNameTargets are in DOM order: 1..4
  this.underlyingNameTargets.forEach((el, idx) => {
    const v = (el.value || "").trim();
    names.push(v.length ? v : `Underlying ${idx + 1}`);
  });
  // ensure length 4 even if some are missing in DOM
  while (names.length < 4) names.push(`Underlying ${names.length + 1}`);
  return names.slice(0, 4);
}

// Update the legend labels for the 4 price datasets.
updateDatasetLabels() {
  if (!this.chart) return;
  const names = this.getUnderlyingNames();

  // first 4 datasets are your price series
  for (let i = 0; i < 4 && i < this.chart.data.datasets.length; i++) {
    this.chart.data.datasets[i].label = names[i];
  }

  // also rename strike datasets if they already exist (after index 4)
  for (let i = 4; i < this.chart.data.datasets.length; i++) {
    const ds = this.chart.data.datasets[i];
    // we tagged strike datasets with `ds._isStrike = true` (see buildStrikeDataset below)
    if (ds && ds._isStrike && typeof ds._uindex === "number") {
      ds.label = `${names[ds._uindex]} Strike`;
    }
  }

  this.chart.update();
}


// Use a faint version of each underlying’s color for the strike line
strikeColorFor(i) {
  // match the 4 underlying colors you used:
  const base = {
    1: 'rgba(255, 99, 132, 0.7)',
    2: 'rgba(54, 162, 235, 0.7)',
    3: 'rgba(255, 206, 86, 0.7)',
    4: 'rgba(75, 192, 192, 0.7)'
  };
  return base[i] || 'rgba(255,255,255,0.7)';
}

  chartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false, // fill grid cell like portfolio chart
      scales: {
        y: {
          beginAtZero: true,
          min: 0, // prices can’t go below 0
          border: { color: 'white' },
          grid:   { color: 'gray'  },
          ticks:  { color: 'white' }
        },
        x: {
          border: { color: 'white' },
          grid:   { color: 'gray'  },
          ticks:  { color: 'white' }
        }
      }
    };
  }
}