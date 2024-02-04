import { Controller } from "@hotwired/stimulus";

export default class extends Controller {
  static targets = ["chart", "incomeSlider", "incomeInput", "expensesSlider", "expensesInput", "savingsSlider", "savingsInput", "number_of_yearsSlider", "number_of_yearsInput", "inflationSlider", "inflationInput"];
  static values = { insuranceIncluded: Array }

  connect() {
    this.portfolioId = this.data.get("portfolio-id");
    this.insuranceIncludedValue = []; // Initialize with all insurances included
    this.fetchAndInitialize();
  }

  fetchAndInitialize() {
    if (this.portfolioId) {
      this.fetchInsuranceData().then(insuranceData => {
        this.insuranceData = insuranceData;
        // Initialize all insurances as included on first load
        if (!this.hasInsuranceIncludedValue) {
          this.insuranceIncludedValue = this.insuranceData.map(insurance => insurance.id);
        }
        this.initializeChart();
      });
    } else {
      // Initialize the chart with default data if there's no portfolio ID
      this.insuranceData = this.getDefaultInsuranceData(); // Implement this method to return default data
      this.initializeChart();
    }
  }

  toggleInsurance(event) {
    const insuranceId = parseInt(event.target.dataset.insuranceId);
    // Dispatch a custom event with the insuranceId
    const customEvent = new CustomEvent('toggle-insurance', { detail: { insuranceId } });
    window.dispatchEvent(customEvent);
  }
  // Existing methods...

  calculateTotalInsurancePayoutsPerYear(years) {
    let payoutsPerYear = new Array(years + 1).fill(0); // Include Year 0

    this.insuranceData.forEach(insurance => {
      // Skip excluded insurances
      if (!this.insuranceIncludedValue.includes(insurance.id)) return;

      const insurancePayouts = this.calculateInsurancePayoutsOverTime(insurance, years + 1); // Include Year 0
      for (let year = 0; year <= years; year++) {
        payoutsPerYear[year] += insurancePayouts[year];
      }
    });

    return payoutsPerYear;
  }

  updateChart(event) {
    if (event) event.preventDefault();
    this.syncValues(event.target);
    this.initializeChart();
  }

  syncValues(target) {
    if (target && target.name) {
      // Attempt to extract the name within brackets
      const match = target.name.match(/\[(.*?)\]/);
      let targetName;
  
      if (match) {
        // If the pattern matches, use the name within brackets
        targetName = match[1];
      } else {
        // If no match, use the entire name attribute
        targetName = target.name;
      }
  
      // Determine the suffix based on the target type
      const suffix = target.type === 'range' ? "Input" : "Slider";
  
      // Update the corresponding target's value
      if (this[`${targetName}${suffix}Target`]) {
        this[`${targetName}${suffix}Target`].value = target.value;
      } else {
        console.error(`No target found for ${targetName}${suffix}`);
      }
    } else {
      console.error('Target or target name is undefined');
    }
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
    // Start from 0 to include Year 0 in the labels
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
