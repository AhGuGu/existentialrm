// app/javascript/controllers/insurances_show_controller.js
import { Controller } from "@hotwired/stimulus";

// Uses global Chart.js via CDN. Add in <head> if not already:
// <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js" defer></script>
export default class extends Controller {
  static targets = ["payload", "chart"];

  connect() {
    if (!window.Chart) {
      console.error("Chart.js not loaded. Add CDN script in <head>.");
      return;
    }

    let item = {};
    try {
      item = JSON.parse(this.payloadTarget?.textContent || "{}");
    } catch (e) {
      console.error("Invalid insurance JSON:", e);
      item = {};
    }
    this.draw(item);
  }

  draw(i) {
    // Labels: Year 0..duration; values: start at Year 1
    const duration = Math.max(0, parseInt(i.payout_duration || 0, 10));
    const labels = Array.from({ length: duration + 1 }, (_, idx) => `Year ${idx}`);

    const amt  = parseFloat(i.payout_amount || 0);
    const mode = (i.payout_mode || "").toString().toLowerCase().trim();
    const perYear = mode === "monthly" ? amt * 12 : amt;

    const data = Array(duration + 1).fill(0);
    for (let y = 1; y <= duration; y++) data[y] = perYear;

    if (this.chart) this.chart.destroy();
    this.chart = new window.Chart(this.chartTarget.getContext("2d"), {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: (i.name && i.name.length ? i.name : `Insurance #${i.id || ""}`).trim(),
          data,
          borderColor: "#60a5fa",
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.1,
          fill: false,
        }]
      },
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
            ticks: { color: "#fff", autoSkip: false, stepSize: 1 }, // show every year
            grid: { color: "rgba(255,255,255,0.1)" }
          }
        }
      }
    });
  }

  disconnect() {
    if (this.chart) this.chart.destroy();
  }
}
