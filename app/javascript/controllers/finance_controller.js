import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
  static targets = ["chart", "incomeSlider", "incomeInput", "expensesSlider", "expensesInput", "savingsSlider", "savingsInput", "number_of_yearsSlider", "number_of_yearsInput", "inflationSlider", "inflationInput"];

  connect() {
    this.portfolioId = this.data.get("portfolio-id");
  
    if (this.portfolioId) {
      this.initializeChart();
    } else {
      console.log("No portfolio ID present. User might not be logged in or might not have a portfolio.");
      // Consider adding logic to handle this case, like showing a message to the user
    }
    const portfolioId = this.data.get("portfolio-id");
    console.log("Portfolio ID:", portfolioId);
  }

  updateChart(event) {
    if (event) event.preventDefault();
    this.syncValues(event.target);
    this.initializeChart();
  }

  syncValues(target) {
    const targetName = target.name.split('[').pop().split(']').shift();
    if (!targetName) {
      console.error('Unexpected target name format:', target.name);
      return;
    }
  
    const inputTarget = this[`${targetName}InputTarget`];
    const sliderTarget = this[`${targetName}SliderTarget`];
  
    if (target.type === 'range' && inputTarget) {
      inputTarget.value = target.value;
    } else if (target.type === 'number' && sliderTarget) {
      sliderTarget.value = target.value;
    }
  }

  initializeChart() {
    this.fetchInsuranceData().then(insuranceData => {
      const ctx = this.chartTarget.getContext('2d');
      const financialData = this.calculateChartData();
      const insuranceDatasets = this.createInsuranceDatasets(insuranceData, financialData.length);

      if (this.financeChart) {
        this.financeChart.destroy();
      }

      this.financeChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: this.generateLabels(),
          datasets: [
            {
              label: 'Financial Projection',
              data: financialData,
              borderColor: 'rgb(75, 192, 192)',
              tension: 0.1
            },
            ...insuranceDatasets
          ]
        },
        options: this.chartOptions()
      });
    });
  }

  generateLabels() {
    const years = parseInt(this.number_of_yearsInputTarget.value);
    return Array.from({ length: years }, (_, i) => `Year ${i + 1}`);
  }

  calculateChartData() {
    const years = parseInt(this.number_of_yearsInputTarget.value);
    const income = parseFloat(this.incomeInputTarget.value);
    const baseExpenses = parseFloat(this.expensesInputTarget.value);
    const savings = parseFloat(this.savingsInputTarget.value);
    const inflationRate = parseFloat(this.inflationInputTarget.value) / 100;

    let currentSavings = savings;
    let cumulativeIncome = 0;
    const data = [];

    for (let year = 1; year <= years; year++) {
      const inflatedExpenses = baseExpenses * Math.pow(1 + inflationRate, year - 1);
      const yearlyIncome = income - inflatedExpenses;
      cumulativeIncome += yearlyIncome;
      currentSavings = savings + cumulativeIncome;

      data.push(currentSavings);
    }

    return data;
  }

  createInsuranceDatasets(insurances, years) {
    return insurances.map(insurance => ({
      label: insurance.name,
      data: this.calculateInsurancePayoutsOverTime(insurance, years),
      borderColor: this.getRandomColor(),
      fill: false,
      tension: 0.1
    }));
  }
  
  calculateInsurancePayoutsOverTime(insurance, years) {
    let payouts = new Array(years).fill(0);
  
    // Convert payout_start from date to year offset if needed
    const payoutStartYear = insurance.payout_start ? new Date(insurance.payout_start).getFullYear() : new Date().getFullYear() + (insurance.premium_tenor || 0);
    const currentYear = new Date().getFullYear();
    const payoutStartOffset = payoutStartYear - currentYear;
  
    for (let year = 1; year <= years; year++) {
      // Check if the current year is within the payout period
      if (year >= payoutStartOffset && year < payoutStartOffset + insurance.payout_duration) {
        payouts[year - 1] = insurance.payout_amount;
      }
    }
  
    console.log(`Payouts for ${insurance.name}:`, payouts); // Debugging line
    return payouts;
  }
  
  fetchInsuranceData() {
    if (!this.portfolioId) {
      return Promise.resolve([]);
    }
  
    return fetch(`/portfolios/${this.portfolioId}/insurances.json`)
      .then(response => response.json())
      .then(data => {
        console.log('Fetched insurance data:', data); // Debugging line
        return data;
      })
      .catch(error => {
        console.error('Error fetching insurance data:', error);
        return []; // Return an empty array in case of error
      });
  }
  

  getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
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

  // ... other methods if needed
}
