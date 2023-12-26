// app/javascript/controllers/finance_controller.js
import { Controller } from "@hotwired/stimulus";


export default class extends Controller {
  static targets = ["income", "expenses", "savings", "years", "inflation", "chart"];

  connect() {
    this.initializeChart();
  }

  updateChart(event) {
    event.preventDefault();
    this.syncValues(event);
    this.initializeChart();
  }

  syncValues(event) {
    const target = event.target;
    const targetType = target.type;
    const targetName = target.name;

    // Update the corresponding input/slider
    if (targetType === 'range') {
      this[`${targetName}Target`].value = target.value;
    } else if (targetType === 'number') {
      this[`${targetName}SliderTarget`].value = target.value;
    }
  }

  initializeChart() {
    const ctx = this.chartTarget.getContext('2d');
    const data = this.calculateChartData();

    if (this.financeChart) {
      this.financeChart.destroy();
    }

    this.financeChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.generateLabels(),
        datasets: [{
          label: 'Financial Projection',
          data: data,
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.1
        }]
      },
      options: {
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }

  generateLabels() {
    const years = parseInt(this.yearsTarget.value);
    return Array.from({length: years}, (_, i) => `Year ${i + 1}`);
  }

  calculateChartData() {
    const years = parseInt(this.yearsTarget.value);
    const income = parseFloat(this.incomeTarget.value);
    const expenses = parseFloat(this.expensesTarget.value);
    const savings = parseFloat(this.savingsTarget.value);
    const inflationRate = parseFloat(this.inflationTarget.value) / 100;

    let currentSavings = savings;
    const data = [];

    for (let year = 1; year <= years; year++) {
      let yearlyIncome = income - expenses;
      yearlyIncome -= yearlyIncome * inflationRate * year;
      currentSavings += yearlyIncome;
      data.push(currentSavings);
    }

    return data;
  }
}
