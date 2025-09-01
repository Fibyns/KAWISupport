// Fetch user-specific dashboard data
async function fetchUserDashboardData() {
    try {
        const response = await fetch('../user/assets/php/dashboard.php');
        const data = await response.json();

        if (data.success) {
            updateDashboard(data);
        } else {
            console.error("Gagal ambil data dashboard:", data.message);
        }
    } catch (error) {
        console.error("Fetch error:", error);
    }
}

// Update the dashboard UI with fetched data
function updateDashboard(data) {
    if (!data) {
        console.error('No data received');
        return;
    }

    // Update welcome message
    const welcomeHeading = document.querySelector('.welcome-text h1');
    if (welcomeHeading) {
        welcomeHeading.textContent = `Welcome ${data.nama}`;
    }

    // Update request stats
    const updateStat = (status, value) => {
        const statValue = document.querySelector(`.${status} .stat-value`);
        if (statValue) statValue.textContent = value;
    };

    updateStat('pending', data.status_counts.pending);
    updateStat('in-progress', data.status_counts['in-progress']);
    updateStat('complete', data.status_counts.complete);
    updateStat('cancel', data.status_counts.cancel);

    // Update total requests
    const totalElement = document.querySelector('.total-request');
    if (totalElement) {
        totalElement.textContent = `Total: ${data.total_requests}`;
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', async () => {
    await fetchUserDashboardData();
});
