import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
  static targets = ["chart", "incomeSlider", "incomeInput", "expensesSlider", "expensesInput", "savingsSlider", "savingsInput", "number_of_yearsSlider", "number_of_yearsInput", "inflationSlider", "inflationInput"];

  connect() {
    this.portfolioId = this.data.get("portfolio-id");
    this.fetchAndInitialize();
  }
  
  fetchAndInitialize() {
    if (this.portfolioId) {
      this.fetchInsuranceData().then(insuranceData => {
        this.insuranceData = insuranceData;
        this.initializeChart();
      });
    } else {
      // Initialize the chart with default data if there's no portfolio ID
      this.insuranceData = this.getDefaultInsuranceData(); // Implement this method to return default data
      this.initializeChart();
    }
  }

  updateChart(event) {
    if (event) event.preventDefault();
    this.syncValues(event.target);
    this.initializeChart();
  }

  syncValues(target) {
    const suffix = target.type === 'range' ? "Input" : "Slider";
    const targetName = target.name.match(/\[(.*?)\]/)[1];
    this[`${targetName}${suffix}Target`].value = target.value;
  }

  fetchAndInitialize() {
    this.fetchInsuranceData().then(insuranceData => {
      this.insuranceData = insuranceData;
      this.initializeChart();
    });
  }

  initializeChart() {
    const ctx = this.chartTarget.getContext('2d');
    const financialData = this.calculateChartData();
    const insuranceDatasets = this.createInsuranceDatasets(this.insuranceData, financialData.length);

    this.financeChart?.destroy();
    this.financeChart = new Chart(ctx, this.chartConfig(financialData, insuranceDatasets));
  }

  chartConfig(financialData, insuranceDatasets) {
    return {
      type: 'line',
      data: {
        labels: this.generateLabels(),
        datasets: [{ label: 'Financial Projection', data: financialData, borderColor: 'rgb(75, 192, 192)', tension: 0.1 }, ...insuranceDatasets]
      },
      options: this.chartOptions()
    };
  }

  generateLabels() {
    return Array.from({ length: parseInt(this.number_of_yearsInputTarget.value) }, (_, i) => `Year ${i + 1}`);
  }

calculateChartData() {
  const years = parseInt(this.number_of_yearsInputTarget.value);
  const income = parseFloat(this.incomeInputTarget.value);
  const baseExpenses = parseFloat(this.expensesInputTarget.value);
  const savings = parseFloat(this.savingsInputTarget.value);
  const inflationRate = parseFloat(this.inflationInputTarget.value) / 100;

  // Calculate total insurance payouts for each year
  let insurancePayoutsPerYear = this.calculateTotalInsurancePayoutsPerYear(years);

  let currentSavings = savings;
  const data = [currentSavings]; // Initialize with initial savings at Year 0

  for (let year = 1; year <= years; year++) {
    // Apply inflation to expenses starting from Year 1
    const inflatedExpenses = baseExpenses * Math.pow(1 + inflationRate, year - 1);
    const yearlyIncome = income - inflatedExpenses + insurancePayoutsPerYear[year - 1]; // Include insurance payouts
    currentSavings += yearlyIncome; // Update current savings based on net income

    data.push(currentSavings);
  }

  return data;
}

  
  
  calculateTotalInsurancePayoutsPerYear(years) {
    let payoutsPerYear = new Array(years).fill(0);
  
    this.insuranceData.forEach(insurance => {
      const insurancePayouts = this.calculateInsurancePayoutsOverTime(insurance, years);
      for (let year = 0; year < years; year++) {
        payoutsPerYear[year] += insurancePayouts[year];
      }
    });
  
    return payoutsPerYear;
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
  
    // Assuming 'payout_start' is a Date object or a date string that can be parsed into a Date object
    const payoutStartYear = insurance.payout_start ? new Date(insurance.payout_start).getFullYear() : 0;
    const currentYear = new Date().getFullYear();
    const payoutStartOffset = payoutStartYear - currentYear; // Calculate the offset from the current year
  
    for (let year = 0; year < years; year++) {
      if (year >= payoutStartOffset && year < (payoutStartOffset + insurance.payout_duration)) {
        // Start adding 'payout_amount' from 'payout_start' year onwards, for the duration of 'payout_duration'
        payouts[year] = insurance.payout_amount;
      }
      // Before 'payout_start' and after 'payout_duration', payouts remain 0
    }
  
    return payouts;
  }
  
  // Helper function to calculate the offset of a given date from the current year
  calculateYearOffset(date) {
    if (!date) return 0; // If no date is provided, assume the start offset is 0
    const startYear = new Date(date).getFullYear();
    const currentYear = new Date().getFullYear();
    return startYear - currentYear;
  }
  
  fetchInsuranceData() {
    if (!this.portfolioId) return Promise.resolve([]);

    return fetch(`/portfolios/${this.portfolioId}/insurances.json`)
      .then(response => response.json())
      .catch(error => {
        console.error('Error fetching insurance data:', error);
        return [];
      });
  }
  
  getRandomColor() {
    return `#${Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0')}`;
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
