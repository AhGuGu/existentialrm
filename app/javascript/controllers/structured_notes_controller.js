import { Controller } from "@hotwired/stimulus";


export default class extends Controller {
  static targets = ["chart", "tenor", "capital", "putStrikePercentage", "priceInputs", "outcomeDisplay", "payoutPercentage", "underlying1StartPrice", "underlying2StartPrice", "underlying3StartPrice", "underlying4StartPrice", "priceInputs", "monthlyPayoutDisplay"];

  connect() {
    this.initializeChart();
    this.tenorValueChanged();
  }

  initializeChart() {
    const ctx = this.chartTarget.getContext('2d');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ["Day 1"],
        datasets: [
          { label: 'Underlying 1', borderColor: 'rgb(255, 99, 132)', tension: 0.1 },
          { label: 'Underlying 2', borderColor: 'rgb(54, 162, 235)', tension: 0.1 },
          { label: 'Underlying 3', borderColor: 'rgb(255, 206, 86)', tension: 0.1 },
          { label: 'Underlying 4', borderColor: 'rgb(75, 192, 192)', tension: 0.1 }
        ]
      },
      options: {}
    });
    this.updateChartData(); // Initialize chart with starting prices
  }

  tenorValueChanged() {
    const tenor = parseInt(this.tenorTarget.value || 1);
    this.generatePriceInputs(tenor);
    this.updateChartLabels(tenor);
  }

  calculateOutcome() {
    console.log("Calculating outcome...")
    const tenor = parseInt(this.tenorTarget.value || 1);
    const capital = parseFloat(this.capitalTarget.value || 0);
    const putStrikePercentage = parseFloat(this.putStrikePercentageTarget.value || 0) / 100;

    let lowestPerformingStock = null;
    let lowestPriceRatio = Infinity;

    this.chart.data.datasets.forEach((dataset, index) => {
      const monthZeroPrice = dataset.data[0];
      const lastMonthPrice = dataset.data[tenor - 1];
      const strikePrice = monthZeroPrice * putStrikePercentage;

      if (lastMonthPrice < strikePrice) {
        const priceRatio = lastMonthPrice / monthZeroPrice;
        if (priceRatio < lowestPriceRatio) {
          lowestPriceRatio = priceRatio;
          lowestPerformingStock = index + 1; // Stock index is 1-based for display purposes
        }
      }
    });

    if (lowestPerformingStock !== null) {
      const conversionPrice = this.chart.data.datasets[lowestPerformingStock - 1].data[0] * putStrikePercentage;
      const convertedUnits = capital / conversionPrice;
      this.outcomeDisplayTarget.textContent = `Conversion occurred to stock ${lowestPerformingStock}. Units received: ${convertedUnits.toFixed(2)}`;
    } else {
      this.outcomeDisplayTarget.textContent = "No conversion occurred.";
    }
  }

  generatePriceInputs(tenor) {
    this.priceInputsTarget.innerHTML = '';
    for (let month = 0; month <= tenor; month++) { // Start from month 0 for initial prices
      const monthDiv = document.createElement('div'); // Create a div for each month
      monthDiv.className = 'flex flex-wrap -mx-2'; // Tailwind classes for flex layout and spacing
  
      for (let stock = 1; stock <= 4; stock++) {
        const inputContainer = document.createElement('div'); // Container for each input
        inputContainer.className = 'p-2 w-full md:w-1/4'; // Tailwind classes for padding and width
  
        const input = document.createElement('input');
        input.type = 'number';
        // Use specific labels for month zero prices
        const placeholder = month === 0 ? `underlying${stock}_start_price` : `M${month}, U${stock} Price`;
        input.placeholder = placeholder;
  
        // Tailwind utility classes for a minimalist design
        input.className = 'appearance-none block w-full bg-gray-100 text-gray-700 border border-gray-200 rounded py-3 px-4 leading-tight focus:outline-none focus:bg-white focus:border-gray-500';
  
        input.dataset.month = month;
        input.dataset.stock = stock;
        input.addEventListener('input', event => this.updateStockPrice(event));
  
        inputContainer.appendChild(input); // Add the input to its container
        monthDiv.appendChild(inputContainer); // Add the input container to the month div
      }
  
      this.priceInputsTarget.appendChild(monthDiv); // Add the month div to the priceInputs container
    }
  }
  
  

  updateStockPrice(event) {
    const month = event.target.dataset.month;
    const stock = event.target.dataset.stock;
    const price = parseFloat(event.target.value || 0);
    this.chart.data.datasets[stock - 1].data[month - 1] = price;
    this.chart.update();
  }

  updateChartLabels(tenor) {
    this.chart.data.labels = Array.from({ length: tenor }, (_, i) => `Month ${i + 1}`);
    this.chart.update();
  }

  updateChartData() {
    // Populate the chart with starting prices for each dataset
    this.chart.data.datasets.forEach((dataset, index) => {
      const startPrice = parseFloat(this[`underlying${index + 1}StartPriceTarget`].value || 0);
      dataset.data = [startPrice];
    });
    this.chart.update();
  }

  calculateMonthlyPayout() {
    const capital = parseFloat(this.capitalTarget.value || 0);
    const annualPayoutPercentage = parseFloat(this.payoutPercentageTarget.value || 0);
    const monthlyPayout = (capital * annualPayoutPercentage / 100) / 12;
    this.monthlyPayoutDisplayTarget.textContent = `Monthly Payout: $${monthlyPayout.toFixed(2)}`;
  }
}
