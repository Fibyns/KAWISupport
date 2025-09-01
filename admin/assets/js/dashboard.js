// Chart instances
const chartInstances = {
    serviceCategories: null,
    monthlyTrend: null,
    unitBar: null,
    serviceByUnit: null
};

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // SweetAlert2 fallback
    if (typeof Swal === 'undefined') {
        console.error('SweetAlert2 not loaded! Using fallback alerts');
        window.Swal = {
            fire: (options) => {
                alert(options.title + '\n' + (options.text || ''));
                return { then: (cb) => cb() };
            }
        };
    }

    loadDashboardData();
    
    // Setup refresh button
    document.getElementById('refreshBtn').addEventListener('click', function() {
        loadDashboardData();
    });
});

// Main function to load all dashboard data
async function loadDashboardData(isManual = false) {
    try {
        const refreshBtn = document.getElementById('refreshBtn');
        refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> Loading...';
        refreshBtn.disabled = true;

        const responses = await Promise.all([
            fetchData('status_counts'),
            fetchData('monthly_trend'),
            fetchData('unit_summary'),
            fetchData('service_categories'),
            fetchData('service_by_unit')
        ]);

        const hasError = responses.some(r => r.error);
        if (hasError) {
            throw new Error('One or more data requests failed');
        }

        const [statusCounts, monthlyTrend, unitSummary, serviceCategories, serviceByUnit] = responses;

        updateStatusCards(statusCounts);
        renderAllCharts({
            status_counts: statusCounts,
            monthly_trend: monthlyTrend,
            unit_summary: unitSummary,
            service_categories: serviceCategories,
            service_by_unit: serviceByUnit
        });

        // ✅ Alert hanya jika refresh manual
        if (isManual) {
            Swal.fire({
                icon: 'success',
                title: 'Dashboard Updated',
                text: 'Data has been refreshed successfully',
                timer: 2000,
                showConfirmButton: false
            });
        }

    } catch (error) {
        console.error('Error loading dashboard data:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to load dashboard data: ' + error.message
        });
    } finally {
        const refreshBtn = document.getElementById('refreshBtn');
        refreshBtn.innerHTML = '<i class="fas fa-sync-alt me-2"></i> Refresh Data';
        refreshBtn.disabled = false;
    }
}

// Helper function to fetch data
async function fetchData(action) {
    try {
        const response = await fetch(`../admin/assets/php/dashboard.php?action=${action}`);
        if (!response.ok) {
            return { error: true, message: `HTTP error! status: ${response.status}` };
        }
        return await response.json();
    } catch (error) {
        return { error: true, message: error.message };
    }
}

// Update status cards with data
function updateStatusCards(statusCounts) {
    document.getElementById('pendingCount').textContent = statusCounts.pending || 0;
    document.getElementById('inProgressCount').textContent = statusCounts['in-progress'] || 0;
    document.getElementById('completeCount').textContent = statusCounts.complete || 0;
    document.getElementById('cancelCount').textContent = statusCounts.cancel || 0;

    // 🔥 Tambahan: hitung total semua status
    const total =
        (statusCounts.pending || 0) +
        (statusCounts['in-progress'] || 0) +
        (statusCounts.complete || 0) +
        (statusCounts.cancel || 0);

    const totalCountEl = document.getElementById('totalCount');
    if (totalCountEl) totalCountEl.textContent = total;
}

// Helper to get CSS variable value
function getCSSVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

// Render all charts with data
function renderAllCharts(data) {
    data = data || {
        monthly_trend: { labels: [], data: [] },
        unit_summary: { labels: [], data: [] },
        service_categories: { labels: [], data: [] },
        service_by_unit: { units: [], services: {}, data: {} }
    };

    if ((data.service_categories.data || []).every(val => val === 0)) {
        data.service_categories.labels = ['No Data'];
        data.service_categories.data = [1];
        data.service_categories.backgroundColor = ['#e2e8f0']; // warna abu-abu terang
    }
    
    // Service Categories Pie Chart
    renderChart('serviceCategories', 'doughnut', {
        labels: data.service_categories.labels || [],
        datasets: [{
            data: data.service_categories.data || [],
            backgroundColor: [
                getCSSVar('--network'),
                getCSSVar('--software'),
                getCSSVar('--hardware'),
                getCSSVar('--technical')
            ],
            borderWidth: 0,
            hoverOffset: 15
        }]
    }, {
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    usePointStyle: true,
                    padding: 20
                }
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        if (total === 0) return 'No data';
                        const percentage = Math.round((context.raw / total) * 100);
                        return `${context.label}: ${context.raw} (${percentage}%)`;
                    }
                }
            }
        }
    });

    // Monthly Trend Line Chart
    renderChart('monthlyTrend', 'line', {
        labels: data.monthly_trend.labels || [],
        datasets: [{
            label: 'Requests',
            data: data.monthly_trend.data || [],
            borderColor: getCSSVar('--network'),
            backgroundColor: 'rgba(78, 115, 223, 0.05)',
            fill: true,
            tension: 0.3,
            borderWidth: 2
        }]
    }, {
        maintainAspectRatio: false,
        responsive: true,
        plugins: {
            legend: { display: false }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: { precision: 0 }
            }
        }
    });

    // Top Requesting Units Bar Chart
    renderChart('unitBar', 'bar', {
        labels: data.unit_summary.labels || [],
        datasets: [{
            label: 'Requests',
            data: data.unit_summary.data || [],
            backgroundColor: getCSSVar('--network'),
            borderRadius: 4
        }]
    }, {
        maintainAspectRatio: false,
        responsive: true,
        plugins: {
            legend: { display: false }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: { precision: 0 }
            }
        }
    });

    // Service Requests by Unit Stacked Bar Chart
    const units = data.service_by_unit?.units || [];
    const serviceData = data.service_by_unit?.data || {};

    const datasets = [
        {
            label: 'Network',
            data: units.map(unit => serviceData[unit]?.Network || 0),
            backgroundColor: getCSSVar('--network')
        },
        {
            label: 'Software',
            data: units.map(unit => serviceData[unit]?.Software || 0),
            backgroundColor: getCSSVar('--software')
        },
        {
            label: 'Hardware',
            data: units.map(unit => serviceData[unit]?.Hardware || 0),
            backgroundColor: getCSSVar('--hardware')
        },
        {
            label: 'Technical',
            data: units.map(unit => serviceData[unit]?.Technical || 0),
            backgroundColor: getCSSVar('--technical')
        }
    ];

    renderChart('serviceByUnit', 'bar', {
        labels: units,
        datasets: datasets
    }, {
        maintainAspectRatio: false,
        responsive: true,
        scales: {
            x: { stacked: true },
            y: {
                stacked: true,
                beginAtZero: true,
                ticks: { precision: 0 }
            }
        }
    });
}

// Helper function to render/update charts
function renderChart(chartName, type, data, options) {
    const ctx = document.getElementById(`${chartName}Chart`);
    if (!ctx) {
        console.error(`Chart container not found: ${chartName}Chart`);
        return;
    }
    
    // Destroy previous instance if exists
    if (chartInstances[chartName]) {
        chartInstances[chartName].destroy();
    }
    
    // Create new chart
    chartInstances[chartName] = new Chart(ctx.getContext('2d'), {
        type: type,
        data: data,
        options: options
    });
}