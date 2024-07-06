import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
  static targets = ["chart"]

  connect() {
    this.bonds = JSON.parse(this.data.get("bonds"));
    this.drawChart();
  }

  drawChart() {
    const ctx = this.chartTarget.getContext('2d');
    const datasets = this.bonds.map(bond => ({
      label: bond.name,
      data: this.calculateBondGrowth(bond),
      borderColor: this.getRandomColor(),
      fill: false,
    }));

    const years = this.calculateYearsRange();

    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: years,
        datasets: datasets
      },
      options: {
        scales: {
          y: {
            beginAtZero: false,
            title: {
              display: true,
              text: 'Value of Bonds ($)'
            }
          },
          x: {
            title: {
              display: true,
              text: 'Years'
            }
          }
        }
      }
    });
  }

  calculateYearsRange() {
    const minYear = Math.min(...this.bonds.map(bond => new Date(bond.start_date).getFullYear()));
    const maxYear = Math.max(...this.bonds.map(bond => new Date(bond.end_date).getFullYear()));
    return Array.from({length: maxYear - minYear + 1}, (_, i) => minYear + i);
  }

  calculateBondGrowth(bond) {
    const startYear = new Date(bond.start_date).getFullYear();
    const endYear = new Date(bond.end_date).getFullYear();
    let currentValue = bond.capital;
    const values = [];

    for (let year = startYear; year <= endYear; year++) {
        // Add data point for the start of the year
        values.push(currentValue);
        // First half-year coupon
        currentValue += currentValue * (bond.coupon_rate / 100 / 2);
        // Second half-year coupon
        currentValue += currentValue * (bond.coupon_rate / 100 / 2);
    }

    return values.map(value => ({ x: year, y: value }));
  }

  getRandomColor() {
    return `#${Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0')}`;
  }
}
