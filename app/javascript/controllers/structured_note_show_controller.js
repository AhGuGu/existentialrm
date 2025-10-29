import { Controller } from "@hotwired/stimulus";

// Use global Chart.js (loaded from CDN)
export default class extends Controller {
  static targets = ["chart"];
  static values = { capital: Number, payoutPercentage: Number, tenor: Number };

  connect() {
    if (!window.Chart) {
      console.error("Chart.js not found — check your <script> tag in layout.");
      return;
    }

    const ctx = this.chartTarget.getContext("2d");
    const capital = Number(this.capitalValue || 0);
    const annualPct = Number(this.payoutPercentageValue || 0);
    const tenor = Math.max(1, parseInt(this.tenorValue || 0, 10));

    const monthly = (capital * (annualPct / 100)) / 12.0;
    const labels = Array.from({ length: tenor + 1 }, (_, i) => `Month ${i}`);
    const data = Array(tenor + 1).fill(0);
    for (let i = 1; i <= tenor; i++) data[i] = monthly;

    this.chart = new window.Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Monthly Payout",
          data,
          borderColor: "#22d3ee",
          borderWidth: 2,
          tension: 0.1,
          fill: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: "#fff" } } },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { color: "#fff" },
            grid: { color: "rgba(255,255,255,0.2)" }
          },
          x: {
            ticks: { color: "#fff" },
            grid: { color: "rgba(255,255,255,0.2)" }
          }
        }
      }
    });
  }

  disconnect() {
    if (this.chart) this.chart.destroy();
  }
}