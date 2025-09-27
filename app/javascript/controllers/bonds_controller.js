import { Controller } from "@hotwired/stimulus";


export default class extends Controller {
  static targets = ["chart"];

  connect() {
    try {
      const bondsData = this.data.get("bonds-value");
      if (bondsData) {
        this.bonds = JSON.parse(bondsData);
        if (this.bonds && this.bonds.length > 0) {
          this.drawChart();
        } else {
          console.error("No bonds data available");
        }
      } else {
        console.error("No data attribute found");
      }
    } catch (error) {
      console.error("Error parsing bonds data:", error);
    }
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

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: years,
        datasets: datasets
      },
      options: this.chartOptions()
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
    let currentValue = bond.norminal_amount;  // Assuming you have a field `norminal_amount`
    const values = [];

    for (let year = startYear; year <= endYear; year++) {
        values.push({ x: year, y: currentValue });
        currentValue += currentValue * (bond.coupon_rate / 100);
    }

    return values;
  }

  getRandomColor() {
    return `#${Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0')}`;
  }

  chartOptions() {
    return {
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
    };
  }
}
