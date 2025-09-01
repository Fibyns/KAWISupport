// Global variables
let globalLimit = null;
let currentData = [];
const currentDate = new Date().toISOString().split('T')[0];

document.addEventListener('DOMContentLoaded', function() {
  // Set default date input
  const tanggalInput = document.getElementById('tanggalInput');
  if (!tanggalInput) return; // Jangan lanjut kalau bukan halaman pengaturan

  tanggalInput.value = currentDate;
  tanggalInput.max = currentDate;

  // Set default limit display
  const limitText = document.getElementById('currentLimitText');
  limitText.textContent = "Belum disetel";

  // Load saved limit from localStorage
  const savedLimit = localStorage.getItem('globalLimit');
  if (savedLimit) {
    document.getElementById('limitInput').value = savedLimit;
    limitText.textContent = savedLimit;
    globalLimit = parseInt(savedLimit);
  }

  // Load data from server
  loadGlobalLimit();
  loadDailyRequests();

  // Event listeners for filters
  tanggalInput.addEventListener('change', loadDailyRequests);
  document.getElementById('searchInput').addEventListener('input', () => {
    const keyword = document.getElementById('searchInput').value.toLowerCase();
    renderTable(currentData, globalLimit, keyword);
  });
});

// Show alert messages (Bootstrap 5)
function showAlert(type, message) {
  const alertContainer = document.getElementById('alertContainer');
  alertContainer.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;
  setTimeout(() => {
    const alert = alertContainer.querySelector('.alert');
    if(alert) {
      const bsAlert = bootstrap.Alert.getOrCreateInstance(alert);
      bsAlert.close();
    }
  }, 5000);
}

function showError(message) {
  showAlert('danger', '❌ ' + message);
  console.error(message);
}

function showSuccess(message) {
  showAlert('success', '✅ ' + message);
  console.log(message);
}

function getAdminId() {
  return typeof currentAdminId !== 'undefined' ? currentAdminId : 0;
}

async function fetchData(action, body = {}) {
  body.action = action;
  try {
    const response = await fetch("../../assets/php/settings.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(body),
    });
    return await response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    return null;
  }
}

// Load global limit from server, update localStorage & UI
async function loadGlobalLimit() {
  try {
    const response = await fetchData('get_global_limit');
    if (response && response.limit_value !== undefined) {
      globalLimit = parseInt(response.limit_value);
      document.getElementById('currentLimitText').textContent = globalLimit;
      document.getElementById('limitInput').value = globalLimit;
      localStorage.setItem('globalLimit', globalLimit);
    }
  } catch (error) {
    console.error("Error loading global limit:", error);
  }
}

// Set limit button handler
async function setLimit() {
  const limitInput = document.getElementById('limitInput');
  const newLimit = parseInt(limitInput.value);

  if (isNaN(newLimit) || newLimit < 1) {
    showError("Limit harus berupa angka dan minimal 1");
    return;
  }

  try {
    const response = await fetchData('set_limit', {
      user_id: 'global',
      limit: newLimit,
      admin_id: getAdminId()
    });

    if (response?.success) {
      globalLimit = newLimit;
      document.getElementById('currentLimitText').textContent = newLimit;
      localStorage.setItem('globalLimit', newLimit);
      showSuccess("Limit berhasil diperbarui");
      renderTable(currentData, globalLimit, document.getElementById('searchInput').value.toLowerCase());
    } else {
      showError(response?.message || "Gagal menyimpan limit");
    }
  } catch (error) {
    console.error("Error setting limit:", error);
    showError("Terjadi kesalahan saat menyimpan limit");
  }
}

// Load daily requests data from server for selected date
async function loadDailyRequests() {
  const selectedDate = document.getElementById('tanggalInput').value;
  try {
    const response = await fetchData('get_daily_requests', { date: selectedDate });

    if (response?.data) {
      currentData = response.data;
      if(response.global_limit !== undefined) {
        globalLimit = response.global_limit;
        document.getElementById('currentLimitText').textContent = globalLimit;
        document.getElementById('limitInput').value = globalLimit;
        localStorage.setItem('globalLimit', globalLimit);
      }
      renderTable(currentData, globalLimit, document.getElementById('searchInput').value.toLowerCase());
    } else {
      currentData = [];
      renderTable([]);
      showError("Data tidak ditemukan");
    }
  } catch (error) {
    console.error("Error loading requests:", error);
    showError("Gagal memuat data pengajuan");
  }
}

// Render table with data, limit and optional search keyword
function renderTable(data = [], limit = null, keyword = '') {
  const tbody = document.querySelector('.settingsTable tbody');
  tbody.innerHTML = '';
  let counter = 1;
  let anyDataShown = false;

  if (!Array.isArray(data) || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7">Tidak ada data.</td></tr>';
    return;
  }

  keyword = keyword.toLowerCase();

  for (const item of data) {
    // Filter by keyword on nipp or username
    if (keyword && !(
        (item.nipp && item.nipp.toLowerCase().includes(keyword)) || 
        (item.username && item.username.toLowerCase().includes(keyword))
      )) {
      continue;
    }

    anyDataShown = true;

    let statusText = "Limit Belum Disetel";
    let statusClass = "text-warning";

    if (limit !== null) {
      if (item.jumlah_pengajuan >= limit) {
        statusText = "Melebihi Limit";
        statusClass = "text-danger";
      } else {
        statusText = "Dalam Limit";
        statusClass = "text-success";
      }
    }

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${counter++}</td>
      <td>${item.nipp || '-'}</td>
      <td>${item.username || '-'}</td>
      <td>${item.unit || '-'}</td>
      <td>${item.jumlah_pengajuan ?? 0}</td>
      <td>${limit !== null ? limit : '-'}</td>
      <td class="${statusClass} fw-bold">${statusText}</td>
    `;
    tbody.appendChild(row);
  }

  if (!anyDataShown) {
    tbody.innerHTML = '<tr><td colspan="7">Tidak ada data yang cocok dengan pencarian.</td></tr>';
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const tanggalInput = document.getElementById("tanggalInput");
  if (tanggalInput) {
    const currentDate = new Date().toISOString().split("T")[0];
    tanggalInput.value = currentDate;
  }
});
