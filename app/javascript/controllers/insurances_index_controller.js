import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
  static targets = ["chart", "payload"];

  connect() {
    if (!window.Chart) {
      console.error("Chart.js not loaded. Ensure CDN script is in <head>.");
      return;
    }

    let insurances = [];
    try {
      insurances = JSON.parse(this.payloadTarget?.textContent || "[]");
      if (!Array.isArray(insurances)) insurances = [];
    } catch (e) {
      console.error("Invalid insurance JSON:", e);
      insurances = [];
    }

    this.drawChart(insurances);
  }

  drawChart(ins) {
    const ctx = this.chartTarget.getContext("2d");

    if (!Array.isArray(ins) || ins.length === 0) {
      this.renderChart(["Year 0", "Year 1"], [{
        label: "No policies",
        data: [0, 0],
        borderColor: "#9ca3af",
        pointRadius: 0,
        tension: 0
      }]);
      return;
    }

    const maxYears = Math.max(1, ...ins.map(i => parseInt(i.payout_duration || 0, 10)));
    const labels = Array.from({ length: maxYears + 1 }, (_, i) => `Year ${i}`);

    const datasets = ins.map((i, idx) => {
      const years = parseInt(i.payout_duration || 0, 10);
      const amt   = parseFloat(i.payout_amount || 0);
      const mode  = (i.payout_mode || "").toString().toLowerCase().trim();

      const perYear = mode === "monthly" ? amt * 12 : amt; // normalize to yearly
      const data = Array(maxYears + 1).fill(0);
      for (let y = 1; y <= years && y <= maxYears; y++) data[y] = perYear;

      return {
        label: i.name && i.name.length ? i.name : `Insurance #${i.id || idx + 1}`,
        data,
        borderColor: this.color(idx),
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.1,
        fill: false
      };
    });

    this.renderChart(labels, datasets);
  }

renderChart(labels, datasets) {
  if (this.chart) this.chart.destroy();
  this.chart = new window.Chart(this.chartTarget.getContext("2d"), {
    type: "line",
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#fff" } },
        tooltip: { mode: "index", intersect: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          min: 0,
          ticks: { color: "#fff" },
          grid: { color: "rgba(255,255,255,0.1)" }
        },
        x: {
          ticks: {
            color: "#fff",
            autoSkip: false,   // ✅ SHOW EVERY LABEL
            stepSize: 1        // ✅ ENSURE 1-year spacing
          },
          grid: { color: "rgba(255,255,255,0.1)" }
        }
      }
    }
  });
}


  color(i) {
    const palette = ["#60a5fa","#34d399","#f472b6","#fbbf24","#a78bfa","#4ade80","#f87171","#22d3ee"];
    return palette[i % palette.length];
  }

  disconnect() {
    if (this.chart) this.chart.destroy();
  }
}
