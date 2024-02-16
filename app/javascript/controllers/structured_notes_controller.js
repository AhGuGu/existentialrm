import { Controller } from "@hotwired/stimulus";


export default class extends Controller {
  static targets = ["chart", "tenor", "capital", "underlying1StartPrice", "underlying2StartPrice", "underlying3StartPrice", "underlying4StartPrice", "priceInputs", "payoutPercentage", "monthlyPayoutDisplay"];

  connect() {
    this.initializeChart();
    this.tenorValueChanged(); // Call this initially to set up inputs for month 1 and to initialize the chart
  }

  initializeChart() {
    const ctx = this.chartTarget.getContext('2d');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ["Month 0"], // Start with Month 0 label
        datasets: this.initializeDatasets()
      },
      options: {}
    });
  }

  calculateMonthlyPayout() {
    const capital = parseFloat(this.capitalTarget.value || 0);
    const annualPayoutPercentage = parseFloat(this.payoutPercentageTarget.value || 0);
    const monthlyPayout = (capital * annualPayoutPercentage / 100) / 12;

    this.monthlyPayoutDisplayTarget.textContent = `Monthly Payout: $${monthlyPayout.toFixed(2)}`;
  }

  tenorValueChanged() {
    const tenor = parseInt(this.tenorTarget.value || 0) + 1; // Adjust for extra month
    this.generatePriceInputs(tenor);
    this.updateChartLabels(tenor);
    this.chart.data.datasets.forEach((_, index) => this.extendDataset(index, tenor));
    this.updateChart(); // Update chart to reflect any initial values or changes
  }

  initializeDatasets() {
    return [
      { label: 'Underlying 1', data: [parseFloat(this.underlying1StartPriceTarget.value || 0)], borderColor: 'rgb(255, 99, 132)', tension: 0.1 },
      { label: 'Underlying 2', data: [parseFloat(this.underlying2StartPriceTarget.value || 0)], borderColor: 'rgb(54, 162, 235)', tension: 0.1 },
      { label: 'Underlying 3', data: [parseFloat(this.underlying3StartPriceTarget.value || 0)], borderColor: 'rgb(255, 206, 86)', tension: 0.1 },
      { label: 'Underlying 4', data: [parseFloat(this.underlying4StartPriceTarget.value || 0)], borderColor: 'rgb(75, 192, 192)', tension: 0.1 }
    ];
  }

  generatePriceInputs(tenor) {
    this.priceInputsTarget.innerHTML = ''; // Clear existing inputs
    const container = document.createElement('div');
    container.className = 'flex flex-wrap justify-start items-center'; // Tailwind classes for the container

    for (let month = 0; month < tenor; month++) { // Start from Month 0
      for (let stock = 1; stock <= 4; stock++) {
        const inputId = `stock-price-${month}-${stock}`; // Unique ID for each input
        const existingValue = this.chart.data.datasets[stock - 1].data[month] || ''; // Retrieve existing value if present

        const input = document.createElement('input');
        input.type = 'number';
        input.id = inputId;
        input.value = existingValue; // Set the existing value if available
        input.placeholder = `M${month}, U${stock} Price`;
        input.className = 'input bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 mr-2 mb-2';
        input.addEventListener('input', (event) => this.updateStockPrice(event, month, stock));

        container.appendChild(input); // Add input to the container
      }
    }

    this.priceInputsTarget.appendChild(container); // Add the container to the target div
  }

  

  updateStockPrice(event, month, stock) {
    const price = parseFloat(event.target.value || 0);
    this.chart.data.datasets[stock - 1].data[month] = price; // Directly use 'month' as it starts from 0
    this.chart.update();
  }

  updateStartPrices() {
    this.chart.data.datasets[0].data[0] = parseFloat(this.underlying1StartPriceTarget.value || 0);
    this.chart.data.datasets[1].data[0] = parseFloat(this.underlying2StartPriceTarget.value || 0);
    this.chart.data.datasets[2].data[0] = parseFloat(this.underlying3StartPriceTarget.value || 0);
    this.chart.data.datasets[3].data[0] = parseFloat(this.underlying4StartPriceTarget.value || 0);
    this.chart.update();
  }
  

  updateChartLabels(tenor) {
    this.chart.data.labels = Array.from({ length: tenor }, (_, i) => `Month ${i}`); // Labels now start from 'Month 0'
  }

  extendDataset(datasetIndex, length) {
    const dataset = this.chart.data.datasets[datasetIndex];
    while (dataset.data.length < length) {
      dataset.data.push(0); // Fill in missing months with default value
    }
  }

  updateChart() {
    this.chart.update();
  }
}
