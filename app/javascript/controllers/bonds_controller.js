import { Controller } from "@hotwired/stimulus"

// Connects to data-controller="bonds"
export default class extends Controller {
  static targets = ["chart", "capital", "coupon", "start_date", "start_price", "end_date", "end_price"];   
  connect() {
    console.log("Connected");
    this.portfolioId = this.data.get("portfolio-id");
   
  }

  initializeChart() {
    const ctx = this.chartTarget.getContext('2d');
    const financialData = this.calculateChartData();
    const insuranceDatasets = this.createInsuranceDatasets(this.insuranceData, financialData.length);
    const bondDatasets = this.createBondDatasets(this.bondData, financialData.length); // Create bond datasets

    if (this.financeChart) this.financeChart.destroy(); // Destroy the existing chart before creating a new one
    this.financeChart = new Chart(ctx, this.chartConfig(financialData, [...insuranceDatasets, ...bondDatasets]));
  }

  chartConfig(financialData, combinedDatasets) {
    return {
      type: 'line',
      data: {
        labels: this.generateLabels(),
        datasets: [{ label: 'Financial Projection', data: financialData, borderColor: 'rgb(75, 192, 192)', tension: 0.1 }, ...combinedDatasets]
      },
      options: this.chartOptions()
    };
  }
}
