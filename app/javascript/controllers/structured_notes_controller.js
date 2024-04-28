import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
  static targets = ["chart", "tenor", "capital", "putStrikePercentage", "priceInputs", "outcomeDisplay", "payoutPercentage", "underlying1StartPrice", "underlying2StartPrice", "underlying3StartPrice", "underlying4StartPrice", "monthlyPayoutDisplay"];

  connect() {
    this.initializeChart();
    this.tenorValueChanged();
  }

  initializeChart() {
    const ctx = this.chartTarget.getContext('2d');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ["Month 0"], // Starting from Month 0
        datasets: [
          { label: 'Underlying 1', borderColor: 'rgb(255, 99, 132)', tension: 0.1 },
          { label: 'Underlying 2', borderColor: 'rgb(54, 162, 235)', tension: 0.1 },
          { label: 'Underlying 3', borderColor: 'rgb(255, 206, 86)', tension: 0.1 },
          { label: 'Underlying 4', borderColor: 'rgb(75, 192, 192)', tension: 0.1 }
        ]
      },
      options: this.chartOptions()
    });
    this.updateChartData(); // Initialize chart with starting prices
  }

  tenorValueChanged() {
    const tenor = parseInt(this.tenorTarget.value || 1);
    this.generatePriceInputs(tenor);
    this.updateChartLabels(tenor);
  }

  calculateOutcome() {
    console.log("Calculating outcome...");
    const tenor = parseInt(this.tenorTarget.value || 1);
    const capital = parseFloat(this.capitalTarget.value || 0);
    const putStrikePercentage = parseFloat(this.putStrikePercentageTarget.value || 0) / 100;
  
    let lowestPerformingStock = null;
    let lowestPriceRatio = Infinity;
  
    this.chart.data.datasets.forEach((dataset, index) => {
      const monthZeroPrice = dataset.data[0];
      const lastMonthPrice = dataset.data[tenor];
      const strikePrice = monthZeroPrice * putStrikePercentage;
  
      if (lastMonthPrice < strikePrice) {
        const priceRatio = lastMonthPrice / monthZeroPrice;
        if (priceRatio < lowestPriceRatio) {
          lowestPriceRatio = priceRatio;
          lowestPerformingStock = index; // Keeping stock index 0-based for internal logic
        }
      }
    });
  
    if (lowestPerformingStock !== null) {
      const lowestStockData = this.chart.data.datasets[lowestPerformingStock];
      const monthZeroPrice = lowestStockData.data[0];
      const conversionPrice = monthZeroPrice * putStrikePercentage;
      const convertedUnits = capital / conversionPrice; // Calculating converted units based on the conversion price
      this.outcomeDisplayTarget.textContent = `Conversion occurred to stock ${lowestPerformingStock + 1}. Units received: ${convertedUnits.toFixed(2)}`; // Adjusting the display to be 1-based
    } else {
      this.outcomeDisplayTarget.textContent = "No conversion occurred.";
    }
  }

  generatePriceInputs(tenor) {
    this.priceInputsTarget.innerHTML = '';
    for (let month = 0; month <= tenor; month++) {
      const monthDiv = document.createElement('div');
      monthDiv.className = 'flex flex-wrap';

      for (let stock = 1; stock <= 4; stock++) {
        const inputContainer = document.createElement('div');
        inputContainer.className = 'py-2 px-1 w-full md:w-1/4';

        const input = document.createElement('input');
        input.type = 'number';
        input.placeholder = month === 0 ? `Underlying ${stock} Start Price` : `Month ${month}, Underlying ${stock} Price`;
        input.className = 'appearance-none block w-full bg-gray-100 text-gray-700 border border-gray-200 rounded py-1 px-2 leading-tight focus:outline-none focus:bg-white focus:border-gray-500';
        input.dataset.month = month;
        input.dataset.stock = stock;
        input.addEventListener('input', event => this.updateStockPrice(event));

        inputContainer.appendChild(input);
        monthDiv.appendChild(inputContainer);
      }

      this.priceInputsTarget.appendChild(monthDiv);
    }
  }

  updateStockPrice(event) {
    const month = parseInt(event.target.dataset.month);
    const stock = parseInt(event.target.dataset.stock);
    const price = parseFloat(event.target.value || 0);
    this.chart.data.datasets[stock - 1].data[month] = price; // Update price for the correct month and stock
    this.chart.update();
  }

  updateChartLabels(tenor) {
    this.chart.data.labels = Array.from({ length: tenor + 1 }, (_, i) => `Month ${i}`); // Include Month 0 in labels
    this.chart.update();
  }

  updateChartData() {
    // Populate the chart with starting prices for each dataset at Month 0
    this.chart.data.datasets.forEach((dataset, index) => {
      const startPrice = parseFloat(this[`underlying${index + 1}StartPriceTarget`].value || 0);
      dataset.data = [startPrice]; // Set Month 0 price
    });
    this.chart.update();
  }

  calculateMonthlyPayout() {
    const capital = parseFloat(this.capitalTarget.value || 0);
    const annualPayoutPercentage = parseFloat(this.payoutPercentageTarget.value || 0);
    const monthlyPayout = (capital * annualPayoutPercentage / 100) / 12;
    this.monthlyPayoutDisplayTarget.textContent = `Monthly Payout: $${monthlyPayout.toFixed(2)}`;
  }

  chartOptions() {
    return {
      scales: {
        y: {
          beginAtZero: true,
          border: {
            color: 'white',
          },
          grid: {
            color: 'gray'
          },
          ticks: {
            color: 'white'
          },
        },
        x: {
          border: {
            color: 'white',
          },
          grid: {
            color: 'gray'
          },
          ticks: {
            color: 'white'
          },
        },
      }
    };
  }
}
