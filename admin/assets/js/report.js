let currentFilter = {};
let cachedData = null;
let dataTableInstance = null;

document.addEventListener('DOMContentLoaded', function() {
  // Inisialisasi date picker kosong
  initDatePickers();

  // Event listeners
  setupEventListeners();

  // Fetch semua data saat load pertama
  fetchDataAndUpdateUI();
});

function initDatePickers() {
  document.getElementById('startDate').value = '';
  document.getElementById('endDate').value = '';
}

function applyClientFilters() {
  const searchText = document.getElementById('searchReport').value.toLowerCase();
  const statusFilter = document.getElementById('statusReport').value.toLowerCase();

  // Pastikan ada data
  const dataToFilter = cachedData || [];
  if (!dataToFilter.length) {
    console.log('Tidak ada data untuk difilter.');
    return;
  }

  const filtered = dataToFilter.filter(item => {
    // Gabungkan semua field yang ingin dicari
    const combinedText = [
      item.nama,
      item.unit,
      item.detail,
      item.alasan,
      item.kategori_network,
      item.kategori_software,
      item.kategori_hardware,
      item.kategori_teknis,
      item.merk,
      item.lokasi,
    ]
      .filter(Boolean) // buang undefined/null
      .join(' ')
      .toLowerCase();

    const matchesSearch = !searchText || combinedText.includes(searchText);

    const status = (item.status || '').toLowerCase();
    const matchesStatus = !statusFilter || status.includes(statusFilter);

    return matchesSearch && matchesStatus;
  });

  console.log('Hasil filter client:', filtered.length, 'data.');
  updateStatistics(filtered);
  updateTable(filtered);
}

function setupEventListeners() {
  const filterBtn = document.getElementById('filterTable');
  filterBtn.addEventListener('click', (e) => {
    e.preventDefault();
    console.log('Tombol filter diklik');
    filterTable();
  });

  document.getElementById('searchReport').addEventListener('input', applyClientFilters);
  document.getElementById('statusReport').addEventListener('change', applyClientFilters);

  const startDateInput = document.getElementById('startDate');
  const endDateInput = document.getElementById('endDate');

  [startDateInput, endDateInput].forEach(input => {
    input.addEventListener('change', debouncedDateChange);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') filterTable();
    });
  });
}

const startDateInput = document.getElementById('startDate');
const endDateInput = document.getElementById('endDate');

// ⏳ Debounce fungsi sekali saja
const debouncedDateChange = debounce(() => {
  const startDate = startDateInput.value;
  const endDate = endDateInput.value;

  if (!startDate && !endDate) {
    console.log('Kedua tanggal kosong, muat semua data.');
    resetFilterAndReload();
  } else {
    filterTable();
  }
}, 300);

// Reset filter dan reload data awal
function resetFilterAndReload() {
  currentFilter = {};
  localStorage.removeItem('lastFilterStart');
  localStorage.removeItem('lastFilterEnd');

  if (cachedData) {
    console.log('Gunakan data cache.');
    updateStatistics(cachedData);
    updateTable(cachedData);
  } else {
    fetchDataAndUpdateUI();
  }
}

[startDateInput, endDateInput].forEach(input => {
    input.addEventListener('change', debouncedDateChange);
});

function handleFilterClick(e) {
    if (e) e.preventDefault();
    console.log('Tombol filter diklik');
    filterTable();
}

// Fetch semua data
async function fetchDataAndUpdateUI() {
  try {
    toggleLoading(true);
    const response = await fetch('/kawisataA/admin/assets/php/report.php');
    const data = await response.json();
    cachedData = Array.isArray(data) ? data : [];
    updateStatistics(cachedData);
    updateTable(cachedData);
  } catch (error) {
    console.error('Error fetching data:', error);
    showAlert('danger', 'Gagal memuat data');
  } finally {
    toggleLoading(false);
  }
}

function updateStatistics(data) {
  document.getElementById('totalGangguan').textContent = data.length;

  const counts = { network: 0, software: 0, hardware: 0, teknis: 0 };
  data.forEach(item => {
    if (item.kategori_network?.trim()) counts.network++;
    if (item.kategori_software?.trim()) counts.software++;
    if (item.kategori_hardware?.trim()) counts.hardware++;
    if (item.kategori_teknis?.trim()) counts.teknis++;
  });

  document.getElementById('gangguanNetwork').textContent = counts.network;
  document.getElementById('gangguanSoftware').textContent = counts.software;
  document.getElementById('gangguanHardware').textContent = counts.hardware;
  document.getElementById('gangguanTeknis').textContent = counts.teknis;
}

function loadInitialData() {
    // Jika tidak ingin load data otomatis, kosongkan tabel saja
    updateTable([]);
    
    // Atau jika ingin load data default:
    // fetchDefaultData();
}

function setupFilterButton() {
    const filterBtn = document.getElementById('filterTable');
    
    // Hapus event listener lama jika ada
    filterBtn.replaceWith(filterBtn.cloneNode(true));
    
    // Tambahkan event listener baru
    document.getElementById('filterTable').addEventListener('click', function(e) {
        e.preventDefault();
        console.log('Tombol filter diklik');
        filterTable();
    });
}

function updateTable(data) {
  const table = document.getElementById('tableGangguan');
  const tbody = table.querySelector('tbody');
  tbody.innerHTML = '';

  if (!data.length) {
    tbody.innerHTML = '<tr><td colspan="100%" class="text-center">Tidak ada data ditemukan</td></tr>';
    return;
  }

  const fragment = document.createDocumentFragment();
  data.forEach((item, index) => {
    const row = document.createElement('tr');
    row.innerHTML = generateTableRowHTML(item, index);
    fragment.appendChild(row);
  });

  tbody.appendChild(fragment);

  if (dataTableInstance) {
    dataTableInstance.destroy();
  }
  initOrRefreshDataTable();
  paginateTable(10, document.getElementById('tableGangguan'));
}

function generateTableRowHTML(item, index) {
    const createdAt = item.created_at ? new Date(item.created_at) : new Date();
    const formattedDate = createdAt.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
    
    return `
        <td class="nowrap">${index + 1}</td>
        <td class="nowrap">${formattedDate}</td>
        <td class="nowrap fw-semibold">${item.nama || '-'}</td>
        <td class="nowrap">${item.unit || '-'}</td>
        <td class="nowrap">${item.kategori_network || '-'}</td>
        <td class="nowrap">${item.kategori_software || '-'}</td>
        <td class="nowrap">${item.kategori_hardware || '-'}</td>
        <td class="nowrap">${item.kategori_teknis || '-'}</td>
        <td class="nowrap">${item.merk || '-'}</td>
        <td class="nowrap">${item.lokasi || '-'}</td>
        <td class="text-truncate" style="max-width: 200px;" title="${item.detail || ''}">
            ${item.detail || '-'}
        </td>
        <td class="text-truncate" style="max-width: 200px;" title="${item.alasan || ''}">
            ${item.alasan || '-'}
        </td>
        <td class="nowrap">${formatFotoBukti(item.foto_bukti)}</td>
        <td class="nowrap">${getStatusBadge(item.status)}</td>
    `;
}

function initOrRefreshDataTable() {
    const table = document.getElementById('dataTable');
    if (!table) return;

    if (dataTableInstance) {
        dataTableInstance.destroy();
    }

    dataTableInstance = new simpleDatatables.DataTable(table, {
        perPage: 10,
        perPageSelect: [5, 10, 20, 50],
        labels: {
            placeholder: "Cari...",
            perPage: "{select} data per halaman",
            noRows: "Tidak ada data ditemukan",
            info: "Menampilkan {start} sampai {end} dari {rows} data",
            noResults: "Tidak ada hasil pencarian"
        },
        columns: [
            { select: 0, sort: "asc" },
            { select: 1, type: "date", format: "DD MMM YYYY" }
        ]
    });
}

// Fungsi filter utama
function filterTable() {
  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;

  if (!startDate && !endDate) {
    if (Object.keys(currentFilter).length === 0) {
      console.log('Tidak ada filter aktif, tidak reload.');
      return;
    }
    resetFilterAndReload();
    return;
  }

  if (
    currentFilter.startDate === startDate &&
    currentFilter.endDate === endDate
  ) {
    console.log('Filter sama dengan sebelumnya, tidak reload.');
    return;
  }

  currentFilter = { startDate, endDate };
  saveLastFilter(startDate, endDate);
  fetchFilteredData(startDate, endDate);
}

function debounce(func, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => func.apply(this, args), delay);
  };
}

// Fetch data dengan tanggal filter
async function fetchFilteredData(startDate, endDate) {
  try {
    toggleLoading(true);
    const params = new URLSearchParams({
      start_date: startDate,
      end_date: endDate,
      nocache: Date.now()
    });
    const response = await fetch(`/kawisataA/admin/assets/php/report.php?${params}`);
    const data = await response.json();
    console.log('Data difilter:', data);
    updateStatistics(data);
    updateTable(data);
    updateExportButtons(startDate, endDate);
  } catch (error) {
    console.error('Error fetching filtered data:', error);
    showAlert('danger', 'Gagal memuat data');
  } finally {
    toggleLoading(false);
  }
}

// Format tanggal untuk API (YYYY-MM-DD)
function formatDateForAPI(dateString) {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
}

// Simpan filter terakhir
function saveLastFilter(startDate, endDate) {
    localStorage.setItem('lastFilterStart', startDate);
    localStorage.setItem('lastFilterEnd', endDate);
}

// Load filter terakhir saat halaman dimuat
function loadLastFilter() {
    const startDate = localStorage.getItem('lastFilterStart');
    const endDate = localStorage.getItem('lastFilterEnd');
    
    if (startDate && endDate) {
        document.getElementById('startDate').value = startDate;
        document.getElementById('endDate').value = endDate;
    } else {
        // Set default date (misalnya 7 hari terakhir)
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - 7);
        
        document.getElementById('startDate').value = startDate.toISOString().split('T')[0];
        document.getElementById('endDate').value = endDate.toISOString().split('T')[0];
    }
}

// Update tombol export dengan parameter filter
function updateExportButtons(startDate, endDate) {
    const excelBtn = document.getElementById('exportExcel');
    const pdfBtn = document.getElementById('exportPDF');
    
    if (excelBtn) {
        excelBtn.href = `admin/assets/php/export.php?type=excel&start_date=${startDate}&end_date=${endDate}`;
    }
    
    if (pdfBtn) {
        pdfBtn.href = `admin/assets/php/export.php?type=pdf&start_date=${startDate}&end_date=${endDate}`;
    }
}

// Event listener untuk tombol filter
document.getElementById('filterTable').addEventListener('click', filterTable);

// Event listener untuk tekan Enter di input date
document.getElementById('startDate').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') filterTable();
});

document.getElementById('endDate').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') filterTable();
});

function getStatusBadge(status) {
    if (!status) return '-';
    
    // Normalize status to lowercase for consistent matching
    const normalizedStatus = (status || '').toString().toLowerCase();
    
    // Status configuration with your exact colors
    const statusConfig = {
        'complete': {
            text: 'Complete',
            bgColor: '#d4edda',
            textColor: '#155724',
            borderColor: '#c3e6cb'
        },
        'in-progress': {
            text: 'In Progress',
            bgColor: '#fff8c4',
            textColor: '#856404',
            borderColor: '#ffe58f'
        },
        'pending': {
            text: 'Pending',
            bgColor: '#ffe5b4',
            textColor: '#c66a00',
            borderColor: '#ffb84d'
        },
        'cancel': {
            text: 'Canceled',
            bgColor: '#f8d7da',
            textColor: '#721c24',
            borderColor: '#f5c6cb'
        }
    };
    
    // Find matching status (supports partial matches)
    const matchedStatus = Object.keys(statusConfig).find(key => 
        normalizedStatus.includes(key)
    ) || 'complete'; // Default to complete if no match
    
    const config = statusConfig[matchedStatus] || statusConfig.complete;
    
    // Create the badge with your exact styling
    return `
        <span class="status-badge" style="
            background-color: ${config.bgColor};
            color: ${config.textColor};
            border: 1px solid ${config.borderColor};
            padding: 4px 12px;
            border-radius: 50px;
            font-weight: 500;
            font-size: 0.8rem;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            white-space: nowrap;
            box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        ">
            ${config.text}
        </span>
    `;
}

// Fungsi untuk memformat foto bukti
function formatFotoBukti(fotoPath) {
    if (!fotoPath) {
        return '-';
    }
    
    // Cek ekstensi file untuk menentukan jenis preview
    const ext = fotoPath.split('.').pop().toLowerCase();
    const isImage = ['jpg', 'jpeg', 'png', 'gif'].includes(ext);
    
    if (isImage) {
        return `
            <a href="/kawisataA/user/assets/images/foto_bukti/${fotoPath}" 
               target="_blank" 
               class="text-primary"
               data-bs-toggle="tooltip" 
               title="Lihat Foto">
                <i class="mdi mdi-image"></i>
            </a>
        `;
    }
    
    return `
        <a href="/kawisataA/user/assets/images/foto_bukti/${fotoPath}" 
           target="_blank" 
           class="text-primary"
           data-bs-toggle="tooltip" 
           title="Lihat Dokumen">
            <i class="mdi mdi-file-document"></i>
        </a>
    `;
}

// Fungsi bantu untuk menampilkan alert
function showAlert(type, message) {
    const alertBox = document.createElement('div');
    alertBox.className = `alert alert-${type} alert-dismissible fade show`;
    alertBox.role = 'alert';
    alertBox.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    // Tempatkan alert di container yang sesuai
    const alertContainer = document.getElementById('alertContainer') || document.body;
    alertContainer.prepend(alertBox);
    
    // Auto dismiss setelah 5 detik
    setTimeout(() => {
        alertBox.classList.remove('show');
        setTimeout(() => alertBox.remove(), 150);
    }, 5000);
}

// Fungsi untuk toggle loading state
function toggleLoading(show) {
    const filterBtn = document.getElementById('filterTable');
    const searchIcon = filterBtn.querySelector('.mdi-magnify');
    
    if (show) {
        filterBtn.disabled = true;
        searchIcon.classList.add('d-none');
        filterBtn.innerHTML += '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>';
    } else {
        filterBtn.disabled = false;
        const spinner = filterBtn.querySelector('.spinner-border');
        if (spinner) spinner.remove();
        searchIcon.classList.remove('d-none');
    }
}

// pagination
function paginateTable(rowsPerPage, table) {
  const tbody = table.querySelector('tbody');
  const rows = Array.from(tbody.querySelectorAll('tr'));
  const totalPages = Math.ceil(rows.length / rowsPerPage);

  let currentPage = 1;

  // Jika data <= rowsPerPage, sembunyikan pagination dan tampilkan semua baris
  if (rows.length <= rowsPerPage) {
    document.getElementById('paginationControls').style.display = 'none';
    rows.forEach(row => row.style.display = ''); // Tampilkan semua baris
    return; // Keluar dari fungsi
  }

  // Jika data > rowsPerPage, lanjutkan dengan pagination
  document.getElementById('paginationControls').style.display = 'flex';

  function renderPage(page) {
    console.log(`Menampilkan baris ${(page - 1) * rowsPerPage} sampai ${page * rowsPerPage - 1}`);

    rows.forEach((row, index) => {
      row.style.display = index >= (page - 1) * rowsPerPage && index < page * rowsPerPage ? '' : 'none';
    });

    renderControls();
  }

  function renderControls() {
    const container = document.getElementById('paginationControls');
    if (!container) {
      console.error('Elemen #paginationControls tidak ditemukan di DOM.');
      return;
    }

    container.innerHTML = '';
    
    if (totalPages <= 1) return;

    // Tombol Prev
    const prevBtn = document.createElement('button');
    prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
    prevBtn.className = 'btn btn-sm btn-outline-primary me-2';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderPage(currentPage);
      }
    });
    container.appendChild(prevBtn);

    // Hitung indeks baris
    const startRow = (currentPage - 1) * rowsPerPage + 1;
    let endRow = currentPage * rowsPerPage;
    if (endRow > rows.length) endRow = rows.length;

    // Keterangan Menampilkan
    const pageInfo = document.createElement('span');
    pageInfo.textContent = `Menampilkan ${startRow} - ${endRow} dari ${rows.length} data`;
    pageInfo.className = 'mt-1';
    container.appendChild(pageInfo);

    // Tombol Next
    const nextBtn = document.createElement('button');
    nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
    nextBtn.className = 'btn btn-sm btn-outline-primary ms-2';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages) {
        currentPage++;
        renderPage(currentPage);
      }
    });
    container.appendChild(nextBtn);
  }

  renderPage(currentPage);
}