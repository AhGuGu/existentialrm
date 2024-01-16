// app/javascript/controllers/finance_controller.js
import { Controller } from "@hotwired/stimulus";


export default class extends Controller {
  static targets = ["chart", "incomeSlider", "incomeInput", "expensesSlider", "expensesInput", "savingsSlider", "savingsInput", "number_of_yearsSlider", "number_of_yearsInput", "inflationSlider", "inflationInput", "solutionsContainer", "solutionTemplate"];

  connect() {
    this.financialSolutions = [];
    this.initializeChart();
  }

  addFinancialSolution(event) {
    // Optional: Prevent default if event object is present
    if (event) event.preventDefault();
  
    const templateContent = this.solutionTemplateTarget.content;
    const clone = document.importNode(templateContent, true);
    const solutionId = this.financialSolutions.length;
    clone.querySelector('.financial-solution').dataset.solutionId = solutionId;
    
    const removeButton = clone.querySelector('.remove-solution');
    removeButton.addEventListener('click', () => this.removeFinancialSolution(solutionId));
  
    this.solutionsContainerTarget.appendChild(clone);
    this.financialSolutions.push(clone);
    this.updateChart();
  }

  removeFinancialSolution(solutionId) {
    const solutionToRemove = this.solutionsContainerTarget.querySelector(`[data-solution-id="${solutionId}"]`);
    this.solutionsContainerTarget.removeChild(solutionToRemove);
    this.financialSolutions.splice(solutionId, 1);
    this.updateChart();
  }

  updateChart(event) {
    if (event) event.preventDefault();
    this.syncValues(event.target);
  
    console.log('Chart updated with values:', {
      savings: this.savingsInputTarget.value,
      income: this.incomeInputTarget.value,
      // ... other values
    });
  
    this.initializeChart();
  }

  syncValues(target) {
    const targetName = target.name.split('[').pop().split(']').shift(); // Extracts the key name
  
    if (!targetName) {
      console.error('Unexpected target name format:', target.name);
      return;
    }
  
    // Assuming the target name is correct and targets are correctly named in data attributes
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
    const data = this.calculateChartData();

    if (this.financeChart) {
      this.financeChart.destroy();
    }

    this.financeChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.generateLabels(),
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
      }
    });
  }

  generateLabels() {
    const years = parseInt(this.number_of_yearsInputTarget.value);
    return Array.from({length: years}, (_, i) => `Year ${i + 1}`);
  }

  calculateChartData() {
    const years = parseInt(this.number_of_yearsInputTarget.value);
    const income = parseFloat(this.incomeInputTarget.value);
    const baseExpenses = parseFloat(this.expensesInputTarget.value); // Base expenses without inflation
    const savings = parseFloat(this.savingsInputTarget.value);
    const inflationRate = parseFloat(this.inflationInputTarget.value) / 100;

    let currentSavings = savings;
    let cumulativeIncome = 0;
    const data = [];

    for (let year = 1; year <= years; year++) {
      // Calculate inflated expenses for the current year
      const inflatedExpenses = baseExpenses * Math.pow(1 + inflationRate, year - 1);

      // Calculate yearly income (not cumulative) and add it to cumulative income
      const yearlyIncome = income - inflatedExpenses;
      cumulativeIncome += yearlyIncome;

      // Calculate current savings: initial savings + cumulative income
      currentSavings = savings + cumulativeIncome;

      data.push(currentSavings);
    }

    return data;
  }
}
