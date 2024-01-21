import { Controller } from "@hotwired/stimulus";


export default class extends Controller {
  static targets = ["chart", "incomeSlider", "incomeInput", "expensesSlider", "expensesInput", "savingsSlider", "savingsInput", "number_of_yearsSlider", "number_of_yearsInput", "inflationSlider", "inflationInput", "solutionsContainer", "solutionTemplate"];

  connect() {
    this.portfolioId = this.data.get("portfolio-id");
    this.initializeChart();
  }

  updateChart(event) {
    if (event) event.preventDefault();
    this.syncValues(event.target);
    this.initializeChart();
  }

  syncValues(target) {
    const targetName = target.name.split('[').pop().split(']').shift(); // Extracts the key name
  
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
    const ctx = this.chartTarget.getContext('2d');
    const financialData = this.calculateChartData();
  
    this.fetchInsuranceData().then(insuranceData => {
      // Ensure insuranceData is an array
      if (!Array.isArray(insuranceData)) {
        console.error('Expected an array for insurance data, received:', insuranceData);
        return; // Exit if it's not an array
      }
      const insuranceChartData = this.calculateInsuranceChartData(insuranceData);
  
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
            ...insuranceChartData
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

  calculateInsuranceChartData(insurances) {
    return insurances.map(insurance => {
      let values = [];
      let currentBalance = 0;
  
      for (let year = 1; year <= insurance.tenor; year++) {
        if (year === 1) {
          // Set the initial value to the premium
          currentBalance = insurance.premium;
        }
  
        // Determine the start of the payout period
        const payoutStart = insurance.payout_start ? insurance.payout_start : insurance.premium_tenor + 1;
  
        // Add the payout each year during the payout period
        if (year >= payoutStart && year < payoutStart + insurance.payout_duration) {
          currentBalance += insurance.payout;
        }
  
        // Add the current balance for this year to the values array
        values.push(currentBalance);
      }
  
      return {
        label: insurance.name,
        data: values,
        borderColor: this.getRandomColor(),
        tension: 0.1
      };
    });
  }
  
  fetchInsuranceData() {
    if (!this.portfolioId) {
      console.error("Portfolio ID is undefined.");
      return Promise.resolve([]); // Return an empty array to avoid further errors
    }
  
    return fetch(`/portfolios/${this.portfolioId}/insurances.json`)
      .then(response => response.json())
      .then(data => {
        console.log('Fetched insurance data:', data);
        return data;
      })
      .catch(error => console.error('Error fetching insurance data:', error));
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

