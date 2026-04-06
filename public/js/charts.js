/**
 * Charts Module
 * Handles creation and management of dashboard charts
 */

let summaryChart = null;
let categoryChart = null;
let trendsChart = null;

const chartColors = {
  income: '#10b981',
  expense: '#ef4444',
  accent1: '#3b82f6',
  accent2: '#8b5cf6',
  accent3: '#ec4899',
  accent4: '#f59e0b',
  accent5: '#06b6d4'
};

const getCategoryColors = (count) => {
  const colors = [
    '#3b82f6',
    '#8b5cf6',
    '#ec4899',
    '#f59e0b',
    '#10b981',
    '#06b6d4',
    '#14b8a6',
    '#f97316'
  ];
  const result = [];
  for (let i = 0; i < count; i++) {
    result.push(colors[i % colors.length]);
  }
  return result;
};

/**
 * Initialize Summary Chart (Income vs Expense Doughnut)
 */
export const initSummaryChart = (income, expense) => {
  const ctx = document.getElementById('summary-chart');
  if (!ctx) return;

  if (summaryChart) {
    summaryChart.destroy();
  }

  const total = income + expense;
  const incomePercent = total > 0 ? ((income / total) * 100).toFixed(1) : 0;
  const expensePercent = total > 0 ? ((expense / total) * 100).toFixed(1) : 0;

  summaryChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Income', 'Expense'],
      datasets: [
        {
          data: [income, expense],
          backgroundColor: [chartColors.income, chartColors.expense],
          borderColor: '#ffffff',
          borderWidth: 2,
          hoverBorderWidth: 3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { family: "'Manrope', sans-serif", size: 13 },
            color: '#111827',
            padding: 16,
            usePointStyle: true,
            pointStyle: 'circle'
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleFont: { family: "'Manrope', sans-serif", size: 13 },
          bodyFont: { family: "'Manrope', sans-serif", size: 12 },
          padding: 12,
          displayColors: true,
          callbacks: {
            label: (context) => {
              const value = context.parsed;
              const percentage = context.dataset.data.reduce((a, b) => a + b, 0) > 0
                ? ((value / context.dataset.data.reduce((a, b) => a + b, 0)) * 100).toFixed(1)
                : 0;
              return `₹${value.toLocaleString('en-IN')} (${percentage}%)`;
            }
          }
        }
      }
    }
  });
};

/**
 * Initialize Category Chart (Expense by Category Bar)
 */
export const initCategoryChart = (data) => {
  const ctx = document.getElementById('category-chart');
  if (!ctx || !data || data.length === 0) return;

  if (categoryChart) {
    categoryChart.destroy();
  }

  const labels = data.map(item => item._id || 'Unknown');
  const values = data.map(item => item.total || 0);
  const colors = getCategoryColors(labels.length);

  categoryChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Expense Amount',
          data: values,
          backgroundColor: colors,
          borderColor: colors.map(c => c + '80'),
          borderWidth: 1,
          borderRadius: 8,
          hoverBackgroundColor: colors.map(c => c + 'dd')
        }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          display: true,
          labels: {
            font: { family: "'Manrope', sans-serif", size: 12 },
            color: '#111827',
            padding: 12
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleFont: { family: "'Manrope', sans-serif", size: 12 },
          bodyFont: { family: "'Manrope', sans-serif", size: 11 },
          padding: 10,
          callbacks: {
            label: (context) => {
              const value = context.parsed.x;
              return `₹${value.toLocaleString('en-IN')}`;
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: {
            color: '#f0f0f0'
          },
          ticks: {
            font: { family: "'Manrope', sans-serif", size: 11 },
            color: '#64748b',
            callback: (value) => {
              return `₹${value / 1000}k`;
            }
          }
        },
        y: {
          ticks: {
            font: { family: "'Manrope', sans-serif", size: 11 },
            color: '#64748b'
          },
          grid: {
            display: false
          }
        }
      }
    }
  });
};

/**
 * Initialize Trends Chart (Monthly Income & Expense Line)
 */
export const initTrendsChart = (data) => {
  const ctx = document.getElementById('trends-chart');
  if (!ctx || !data || data.length === 0) return;

  if (trendsChart) {
    trendsChart.destroy();
  }

  // Sort by month
  const sortedData = [...data].sort((a, b) => a._id - b._id);

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const labels = sortedData.map(item => months[item._id - 1] || `Month ${item._id}`);
  const incomeData = sortedData.map(item => item.income || 0);
  const expenseData = sortedData.map(item => item.expense || 0);

  trendsChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Income',
          data: incomeData,
          borderColor: chartColors.income,
          backgroundColor: chartColors.income + '15',
          borderWidth: 3,
          pointRadius: 5,
          pointBackgroundColor: chartColors.income,
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointHoverRadius: 7,
          tension: 0.4,
          fill: true
        },
        {
          label: 'Expense',
          data: expenseData,
          borderColor: chartColors.expense,
          backgroundColor: chartColors.expense + '15',
          borderWidth: 3,
          pointRadius: 5,
          pointBackgroundColor: chartColors.expense,
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointHoverRadius: 7,
          tension: 0.4,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            font: { family: "'Manrope', sans-serif", size: 13 },
            color: '#111827',
            padding: 16,
            usePointStyle: true,
            pointStyle: 'circle'
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleFont: { family: "'Manrope', sans-serif", size: 13 },
          bodyFont: { family: "'Manrope', sans-serif", size: 12 },
          padding: 12,
          displayColors: true,
          callbacks: {
            label: (context) => {
              const value = context.parsed.y;
              const label = context.dataset.label || '';
              return `${label}: ₹${value.toLocaleString('en-IN')}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: '#f0f0f0',
            drawBorder: false
          },
          ticks: {
            font: { family: "'Manrope', sans-serif", size: 11 },
            color: '#64748b',
            callback: (value) => {
              if (value === 0) return '₹0';
              return value >= 100000
                ? `₹${(value / 100000).toFixed(1)}L`
                : `₹${(value / 1000).toFixed(0)}k`;
            }
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            font: { family: "'Manrope', sans-serif", size: 11 },
            color: '#64748b'
          }
        }
      }
    }
  });
};

/**
 * Load all charts data
 */
export const loadCharts = async (authFetch) => {
  try {
    // Load summary data
    const summary = await authFetch('/api/dashboard/summary');
    initSummaryChart(summary.totalIncome || 0, summary.totalExpense || 0);

    // Load category data
    try {
      const categoryData = await authFetch('/api/dashboard/category');
      if (categoryData && Array.isArray(categoryData)) {
        initCategoryChart(categoryData);
      }
    } catch (error) {
      console.warn('Failed to load category data:', error);
    }

    // Load trends data
    try {
      const trendsData = await authFetch('/api/dashboard/trends');
      if (trendsData && Array.isArray(trendsData)) {
        initTrendsChart(trendsData);
      }
    } catch (error) {
      console.warn('Failed to load trends data:', error);
    }
  } catch (error) {
    console.error('Error loading charts:', error);
  }
};

/**
 * Refresh all charts
 */
export const refreshCharts = async (authFetch) => {
  await loadCharts(authFetch);
};
