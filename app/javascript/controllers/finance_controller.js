import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
  static targets = ["chart", "incomeSlider", "incomeInput", "expensesSlider", "expensesInput", "savingsSlider", "savingsInput", "number_of_yearsSlider", "number_of_yearsInput", "inflationSlider", "inflationInput"];

  connect() {
    this.portfolioId = this.data.get("portfolio-id");
    this.fetchAndInitialize();
  }
  
  async fetchAndInitialize() {
    if (this.portfolioId) {
      const insuranceData = await this.fetchInsuranceData();
      const bondData = await this.fetchBondData(); // Fetch bond data
      this.insuranceData = insuranceData;
      this.bondData = bondData;
      this.initializeChart();
    } else {
      // Initialize the chart with default data if there's no portfolio ID
      this.insuranceData = [];
      this.bondData = []; // Initialize bond data
      this.initializeChart();
    }
  }
  async fetchBondData() {
    if (!this.portfolioId) return Promise.resolve([]);

    return fetch(`/portfolios/${this.portfolioId}/bonds.json`)
        .then(response => response.json())
        .catch(error => {
            console.error('Error fetching bond data:', error);
            return [];
        });
}

  updateChart(event) {
    if (event) event.preventDefault();
    this.syncValues(event.target);
    this.initializeChart();
  }

  syncValues(target) {
    if (target && target.name) {
      const match = target.name.match(/\[(.*?)\]/);
      let targetName = match ? match[1] : target.name;
      const suffix = target.type === 'range' ? "Input" : "Slider";
      
      if (this[`${targetName}${suffix}Target`]) {
        this[`${targetName}${suffix}Target`].value = target.value;
      } else {
        console.error(`No target found for ${targetName}${suffix}`);
      }
    } else {
      console.error('Target or target name is undefined');
    }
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

  generateLabels() {
    return Array.from({ length: parseInt(this.number_of_yearsInputTarget.value) + 1 }, (_, i) => `Year ${i}`);
  }
  

  calculateChartData() {
    const years = parseInt(this.number_of_yearsInputTarget.value);
    const income = parseFloat(this.incomeInputTarget.value);
    const baseExpenses = parseFloat(this.expensesInputTarget.value);
    const savings = parseFloat(this.savingsInputTarget.value);
    const inflationRate = parseFloat(this.inflationInputTarget.value) / 100;
  
    // Calculate total insurance payouts for each year
    let insurancePayoutsPerYear = this.calculateTotalInsurancePayoutsPerYear(years + 1); // Include Year 0
  
    let currentSavings = savings;
    const data = [currentSavings]; // Initialize with initial savings for Year 0
  
    for (let year = 0; year <= years; year++) {
      // Apply inflation to expenses starting from Year 1
      // The 'year - 1' ensures that in Year 1, inflation is applied once
      const inflatedExpenses = baseExpenses * Math.pow(1 + inflationRate, year - 1);
      // Calculate net income for the year, including insurance payouts
      const netIncome = income - inflatedExpenses + insurancePayoutsPerYear[year]; // Use 'year' as index since payouts include Year 0
      currentSavings += netIncome; // Update current savings
      data.push(currentSavings); // Add to data for chart
    }
  
    return data;
  }
  

calculateTotalInsurancePayoutsPerYear(years) {
  // Ensure 'years' is a positive integer
  let validYears = Math.max(parseInt(years) || 0, 1); // Default to 1 if 'years' is not a positive integer

  let payoutsPerYear = new Array(validYears).fill(0);

  this.insuranceData.forEach(insurance => {
    const insurancePayouts = this.calculateInsurancePayoutsOverTime(insurance, validYears);
    for (let year = 0; year < validYears; year++) {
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

  createBondDatasets(bonds, years) {
    return bonds.map(bond => ({
        label: `${bond.name} Coupon Payouts`,
        data: this.calculateBondPayoutsOverTime(bond, years),
        borderColor: this.getRandomColor(),
        fill: false,
        tension: 0.1
    }));
}


  calculateBondPayoutsOverTime(bond, years) {
    let payouts = [];
    const startYear = new Date(bond.start_date).getFullYear();
    const endYear = new Date(bond.maturity_date).getFullYear(); // Using maturity_date for the calculation
    let currentValue = bond.norminal_amount; // Assuming this is the amount the coupon percentage is applied to

    // Calculating the payout for each half-year period
    for (let year = startYear; year <= endYear; year++) {
        for (let half = 0; half < 2; half++) { // Twice a year, hence half=0 for first half, half=1 for second half
            let payout = currentValue * (bond.coupon_amount / 100 / 2); // Calculate half the annual coupon amount
            payouts.push({ x: year + (half * 0.5), y: payout }); // Push the payout for each half-year
        }
    }

    return payouts;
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
  
  fetchBondData() {
    if (!this.portfolioId) return Promise.resolve([]);

    return fetch(`/portfolios/${this.portfolioId}/bonds.json`)
      .then(response => response.json())
      .catch(error => {
        console.error('Error fetching bond data:', error);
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

