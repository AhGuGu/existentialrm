// app/javascript/controllers/finance_controller.js
import { Controller } from "@hotwired/stimulus"
import Chart from 'chart.js/auto'

export default class extends Controller {
  static targets = ["income", "expenses", "savings", "years", "inflation", "chart"]

  connect() {
    this.initializeChart()
  }

  updateChart() {
    this.initializeChart()
  }

  initializeChart() {
    const chartContext = this.chartTarget.getContext('2d')
    const years = this.yearsTarget.value
    const data = Array.from({length: years}, (_, i) => this.calculateYearlyData(i + 1))
    
    if (this.chart) {
      this.chart.destroy()
    }

    this.chart = new Chart(chartContext, {
      type: 'line',
      data: {
        labels: Array.from({length: years}, (_, i) => `Year ${i + 1}`),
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
    })
  }

  calculateYearlyData(year) {
    // Replace this with your actual calculation logic
    return year * (this.incomeTarget.value - this.expensesTarget.value) + parseInt(this.savingsTarget.value)
  }
}
