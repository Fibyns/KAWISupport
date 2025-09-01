// Pagination variables
let currentPage = 1;
const rowsPerPage = 10; // Bisa diubah jadi 15 jika perlu
let allData = [];

function updateStatus(requestId, newStatus) {
  if (!newStatus) return;
  
  fetch('../../../admin/assets/php/request.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `pengajuan_id=${encodeURIComponent(requestId)}&status=${encodeURIComponent(newStatus)}`
  })
  .then(response => {
    if (!response.ok) throw new Error('Network response was not ok');
    return response.text();
  })
  .then(result => console.log('Status update success:', result))
  .catch(error => console.error('Error updating status:', error));
}

document.addEventListener('DOMContentLoaded', () => {
  // Initialize elements and load data
  const searchFilter = document.getElementById("searchFilter");
  const statusFilter = document.getElementById("statusFilter");
  const dateFilter = document.getElementById("dateFilter");

  // 🚀 Hapus filter yang tersimpan
  localStorage.removeItem('requestSearchTerm');
  localStorage.removeItem('requestStatusFilter');
  localStorage.removeItem('requestDateFilter');

  // Load saved filter states (sekarang sudah kosong)
  loadFilterStates();

  // Load initial data
  loadRequests();

  // Setup event listeners
  setupEventListeners();
});

function loadFilterStates() {
  const savedSearch = localStorage.getItem('requestSearchTerm');
  const savedStatus = localStorage.getItem('requestStatusFilter');
  const savedDate = localStorage.getItem('requestDateFilter');

  if (savedSearch) document.getElementById("searchFilter").value = savedSearch;
  if (savedStatus) document.getElementById("statusFilter").value = savedStatus;
  if (savedDate) document.getElementById("dateFilter").value = savedDate;
}

async function loadRequests() {
  try {
    const response = await fetch('../../../admin/assets/php/request.php?timestamp=' + new Date().getTime());
    const data = await response.json();
    
    renderRequests(data);
  } catch (error) {
    console.error('Error loading data:', error);
    // Show error message to user
  }
}

function filterTable() { 
  const searchTerm = document.getElementById("searchFilter").value.toLowerCase();
  const selectedStatus = document.getElementById("statusFilter").value.toLowerCase();
  const selectedDate = document.getElementById("dateFilter").value;

  saveFilterStates();
  
  let rowCounter = 1; // Mulai dari 1 untuk nomor urut
  
  document.querySelectorAll("#requestTableBody tr").forEach(row => {
    const rowText = row.textContent.toLowerCase();
    const statusText = row.querySelector('.status')?.textContent.toLowerCase() || '';
    const dateText = row.cells[1]?.textContent.trim() || '';
    const formattedDate = formatDateForComparison(dateText);

    const shouldShow = (!searchTerm || rowText.includes(searchTerm)) &&
                      (selectedStatus === "all" || statusText.includes(selectedStatus)) &&
                      (!selectedDate || formattedDate === selectedDate);

    row.style.display = shouldShow ? "" : "none";
    
    if (shouldShow) {
      row.querySelector('td:first-child').textContent = rowCounter++;
    }
  });

  // ⬇⬇⬇ Tambahkan ini di sini
  paginateTable(10, document.querySelector('.requestTable'));
}

function renderRequests(requests) {
  const tbody = document.getElementById('requestTableBody');
  tbody.innerHTML = '';

  requests.forEach((request, index) => {
    const row = document.createElement('tr');
    row.dataset.id = request.id;

    const savedAction = localStorage.getItem(`action_${request.id}`);
    const currentStatus = request.status || 'pending';

    row.innerHTML = createRequestRowHTML(request, index, currentStatus);
    tbody.appendChild(row);

    // Tombol detail
    row.querySelector('.detail-btn').addEventListener('click', () => {
      showRequestDetails(request);
    });

    // Event handler untuk dropdown status
    const statusDropdown = row.querySelector('.action-dropdown');
    // Di dalam renderRequests, ubah bagian event change menjadi:
    statusDropdown.addEventListener('change', (e) => handleStatusChange(e, request));
  });

  // Aktifkan pagination
  paginateTable(10, document.querySelector('.requestTable'));
}

function debounce(func, timeout = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => { func.apply(this, args); }, timeout);
  };
}

function setupEventListeners() {
  const searchFilter = document.getElementById("searchFilter");
  const statusFilter = document.getElementById("statusFilter");
  const dateFilter = document.getElementById("dateFilter");

  searchFilter.addEventListener("input", debounce(filterTable, 300));
  statusFilter.addEventListener("change", filterTable);
  dateFilter.addEventListener("change", filterTable);

  document.getElementById('requestTableBody').addEventListener('change', handleStatusChange);
}

async function handleStatusChange(e, request) {
  if (!e.target.classList.contains('action-dropdown')) return;

  const requestId = request?.id;
if (!requestId) {
  console.warn('Request tidak ditemukan!');
  return;
}

  const newStatus = e.target.value;
  const oldStatus = request.status || 'pending';

  if (newStatus === oldStatus) {
    console.log('Status tidak berubah.');
    return;
  }

  const body = new FormData();
  body.append('pengajuan_id', requestId);
  body.append('status', newStatus);
  body.append('note', ''); // Atau bisa ambil dari form/textarea jika ada

  try {
    const response = await fetch('../../../admin/assets/php/request.php', {
      method: 'POST',
      body: body
    });

    const result = await response.text();
    console.log('Update status result:', result);

    // Update UI
    const statusSpan = e.target.closest('tr').querySelector('.status');
    if (statusSpan) {
      statusSpan.className = 'status ' + (newStatus || 'pending');
      statusSpan.textContent = formatStatusText(newStatus || 'pending');
    }

    // Simpan log perubahan di localStorage jika diperlukan
    localStorage.setItem(`action_${requestId}`, newStatus);

    // Refresh ulang data jika perlu lihat perubahan
    loadRequests();

  } catch (err) {
    console.error('Gagal update status:', err);
  }
}

function createRequestRowHTML(request, index, currentStatus) {
  const categories = [];
  if (request.kategori_network && request.kategori_network !== '-') categories.push('Network');
  if (request.kategori_software && request.kategori_software !== '-') categories.push('Software');
  if (request.kategori_hardware && request.kategori_hardware !== '-') categories.push('Hardware');
  if (request.kategori_teknis && request.kategori_teknis !== '-') categories.push('Teknis');

  const kategoriText = categories.length > 0 ? categories.join(', ') : '-';

  return `
    <td class="nowrap">${index + 1}</td>
    <td class="nowrap">${formatDate(request.created_at)}</td>
    <td class="nowrap">${request.ticket_number}</td>
    <td class="nowrap">${request.user_username}</td>
    <td class="nowrap">${request.unit}</td>
    <td class="wrap">${kategoriText}</td>
    <td class="wrap">
      <span class="status ${currentStatus}">
        ${(currentStatus)}
      </span>
    </td>
    <td class="nowrap">
      <select class="form-select action-dropdown" data-id="${request.id}">
        <option value="">-- Pilih --</option>
        <option value="complete" ${currentStatus === 'complete' ? 'selected' : ''}>Complete</option>
        <option value="in-progress" ${currentStatus === 'in-progress' ? 'selected' : ''}>In-Progress</option>
        <option value="pending" ${currentStatus === 'pending' ? 'selected' : ''}>Pending</option>
        <option value="cancel" ${currentStatus === 'cancel' ? 'selected' : ''}>Cancel</option>
      </select>
    </td>
    <td class="nowrap">
      <button class="btn btn-sm detail-btn rounded-pill"
        data-bs-toggle="modal"
        data-bs-target="#detailModal"
        data-id="${request.id}">
        <i class="fas fa-eye"></i>
      </button>
    </td>
  `;
}

function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString.includes(' ') ? dateString.replace(' ', 'T') : dateString);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatStatusText(status) {
  const statusMap = {
    'complete': 'Complete',
    'in-progress': 'In-Progress',
    'pending': 'Pending',
    'cancel': 'Canceled'
  };
  return statusMap[status.toLowerCase()] || 'Pending';
}

function StatusColor(status) {
  const statusColors = {
    'complete': 'success',
    'in-progress': 'warning',
    'pending': 'secondary',
    'cancel': 'danger'
  };
  return statusColors[status] || 'secondary';
}

function saveFilterStates() {
  localStorage.setItem('requestSearchTerm', document.getElementById("searchFilter").value);
  localStorage.setItem('requestStatusFilter', document.getElementById("statusFilter").value);
  localStorage.setItem('requestDateFilter', document.getElementById("dateFilter").value);
}

function formatDateForComparison(dateString) {
  if (!dateString) return '';
  // Format dari formatDate() adalah "dd MMM yyyy"
  const parts = dateString.split(' ');
  if (parts.length !== 3) return '';
  
  const monthMap = {
    'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04', 'Mei': '05', 'Jun': '06',
    'Jul': '07', 'Aug': '08', 'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
  };
  
  const day = parts[0].padStart(2, '0');
  const month = monthMap[parts[1]] || '01';
  const year = parts[2];
  
  return `${year}-${month}-${day}`; // Format YYYY-MM-DD
}

function showRequestDetails(request) {
  // Add this at the start:
  console.log("Full request object:", request); // Debugging
  
  // Ensure we have an ID
  const requestId = request.id || request.pengajuan_id;
  if (!requestId) {
      console.error("No ID found in request object:", request);
      return;
  }
  
  // Set basic info
  document.getElementById('modalRequestId').textContent = request.id;
  document.getElementById('modalTicketNumber').textContent = request.ticket_number;
  document.getElementById('modalDate').textContent = formatDate(request.created_at);
  document.getElementById('modalUser').textContent = request.user_username;
  document.getElementById('modalUnit').textContent = request.unit;
  document.getElementById('modalPhone').textContent = request.nohp || '-';
  document.getElementById('modalLocation').textContent = request.lokasi || '-';
  document.getElementById('modalDetail').textContent = request.detail || '-';

  // Set status
  const statusElement = document.getElementById('modalStatus');
  const currentStatus = request.status || 'pending';
  statusElement.className = 'status-pill status-' + StatusColor(currentStatus);
  statusElement.textContent = formatStatusText(currentStatus);

  // Set categories
  const categoriesContainer = document.getElementById('modalCategories');
  categoriesContainer.innerHTML = '';
  const categories = [
    { label: 'Network', value: request.kategori_network },
    { label: 'Software', value: request.kategori_software },
    { label: 'Hardware', value: request.kategori_hardware },
    { label: 'Teknis', value: request.kategori_teknis }
  ];
  categories.forEach(cat => {
    if (cat.value && cat.value.trim() !== '') {
      categoriesContainer.innerHTML += `
        <div class="mb-2 d-flex">
          <span class="me-2">•</span>
          <div class="text-wrap">
            <strong>${cat.label}:</strong>
            <span class="ms-1">${cat.value}</span>
          </div>
        </div>
      `;
    }
  });

  // Set foto bukti
  const photoElement = document.getElementById('modalPhoto');
  const photoEmpty = document.getElementById('modalPhotoEmpty');
  const photoTimestamp = document.getElementById('photoTimestamp');

  if (request.foto_bukti) {
    photoElement.src = `/kawisataA/user/assets/images/foto_bukti/${request.foto_bukti}`;
    photoElement.classList.remove('d-none');
    photoEmpty.classList.add('d-none');
    const uploadedAt = request.foto_uploaded_at || request.created_at;
    photoTimestamp.textContent = `Diunggah pada: ${formatDate(uploadedAt)}`;
  } else {
    photoElement.classList.add('d-none');
    photoEmpty.classList.remove('d-none');
    photoTimestamp.textContent = '';
  }

  // Tampilkan Modal
  const modalElement = document.getElementById('detailModal');
  if (!modalElement) {
    console.error('Modal detailModal tidak ditemukan di DOM.');
    return;
  }

  const existingInstance = bootstrap.Modal.getInstance(modalElement);
  if (existingInstance && typeof existingInstance.dispose === 'function') {
    existingInstance.dispose();
  }

  const detailModal = new bootstrap.Modal(modalElement);
  detailModal.show();

  // Tambah event listener
  const handleHide = () => {
    modalElement.removeEventListener('hidden.bs.modal', handleHide);
    cleanupModal();
  };
  modalElement.addEventListener('hidden.bs.modal', handleHide);

  // Ambil log status
  fetch(`../../../admin/assets/php/request.php?action=get_logs&pengajuan_id=${request.id}`)
    .then(response => response.json())
    .then(logs => {
      console.log("ISI LOG DARI SERVER:", logs); // ✅ Tambahkan baris ini
      renderLogHistory(logs);
    })
    .catch(err => {
      console.error('Gagal load log:', err);
      document.getElementById('modalLogContainer').innerHTML = '<div class="text-danger">Gagal memuat log.</div>';
    });
    console.log("Pengajuan ID dikirim:", request.id);
}

function loadLogStatus(pengajuanId) {
  const container = document.getElementById('modalLogContainer');
  container.innerHTML = "<p class='text-muted'>Memuat log...</p>";

  fetch(`../../../admin/assets/php/request.php?action=get_pengajuan_log&pengajuan_id=${pengajuanId}`)
    .then(res => res.json())
    .then(logs => renderLogHistory(logs))
    .catch(err => {
      console.error('Gagal load log:', err);
      container.innerHTML = "<div class='text-danger'>Gagal memuat log.</div>";
    });
}

function renderLogHistory(logs) {
  const container = document.getElementById('modalLogContainer'); 
  if (!logs || logs.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="far fa-clock fa-2x mb-2 text-muted"></i>
        <p class="text-muted">Belum ada riwayat perubahan status</p>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="timeline">
      ${logs.map((log, index) => `
        <div class="timeline-item ${index === 0 ? 'first-item' : ''}">
          <div class="timeline-badge ${getingStatusColor(log.status_baru)}"></div>
          <div class="timeline-content card border-0 shadow-sm">
            <div class="card-body p-3">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <h6 class="mb-0">
                  <span class="${getTextColorClass(log.status_lama)} fw-light">
                    ${capitalizeFirstLetter(log.status_lama)}
                  </span>
                  <i class="fas fa-arrow-right mx-2 text-secondary"></i>
                  <span class="${getTextColorClass(log.status_baru)} fw-light">
                    ${capitalizeFirstLetter(log.status_baru)}
                  </span>
                </h6>
                <small class="text-muted">${formatTime(log.waktu)}</small>
              </div>
              <div class="text-secondary small">
                <i class="fas fa-user-circle me-1"></i>
                ${log.username || 'System'}
              </div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>`;
}

// Helper functions
function getingStatusColor(status) {
  const statusColors = {
    'complete': 'bg-success',
    'in-progress': 'bg-warning',
    'pending': 'bg-secondary',
    'cancel': 'bg-danger'
    // tambahkan mapping lainnya
  };
  return statusColors[status.toLowerCase()] || 'bg-secondary';
}

function getTextColorClass(status) {
  const textColors = {
    'complete': 'text-success',
    'in-progress': 'text-warning',
    'pending': 'text-secondary',
    'cancel': 'text-danger'
    // tambahkan mapping lainnya
  };
  return textColors[status.toLowerCase()] || 'text-dark';
}

function capitalizeFirstLetter(string) {
  return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
}

function formatTime(timeString) {
  // Implement your time formatting logic here
  return timeString; // or use moment.js/date-fns
}

function cleanupModal() {
  document.getElementById('modalRequestId').textContent = '';
  document.getElementById('modalDate').textContent = '-';
  document.getElementById('modalUser').textContent = '-';
  document.getElementById('modalUnit').textContent = '-';
  document.getElementById('modalPhone').textContent = '-';
  document.getElementById('modalDetail').textContent = '-';
  document.getElementById('modalStatus').textContent = '-';
  document.getElementById('modalStatus').className = 'status-pill';
  document.getElementById('modalCategories').innerHTML = '';
  document.getElementById('modalPhoto').classList.add('d-none');
  document.getElementById('modalPhoto').src = '';
  document.getElementById('modalPhotoEmpty').classList.remove('d-none');
  document.getElementById('photoTimestamp').textContent = '';
}

// Tambahkan event listener untuk tombol export PDF
document.addEventListener('DOMContentLoaded', function() {
  document.querySelector('.modal-footer').addEventListener('click', function(e) {
    if (e.target.closest('.exportPDF')) {
      exportDetailToPDF();
    }
  });
});

// Fungsi untuk export PDF dari modal detail
function exportDetailToPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const baseUrl = window.location.origin + '/kawisataA/';
    const logoUrl = baseUrl + 'admin/assets/images/LOGOKAIWISATA.jpg';

    const requestId = document.getElementById('modalRequestId').textContent;
    const requestTicketNumber = document.getElementById('modalTicketNumber').textContent;

    // Add loading indicator
    const exportBtn = document.querySelector('.exportPDF');
    const originalText = exportBtn.innerHTML;
    exportBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Membuat PDF...';
    exportBtn.disabled = true;

    // Get logs first
    fetch(`../../../admin/assets/php/request.php?action=get_logs&pengajuan_id=${requestId}`)
        .then(response => {
            if (!response.ok) throw new Error('Gagal mengambil log');
            return response.json();
        })
        .then(logs => {
            toDataURL(logoUrl, function(base64Logo) {
                createPdfContent(doc, base64Logo, logs, requestId, requestTicketNumber);
                exportBtn.innerHTML = originalText;
                exportBtn.disabled = false;
            });
        })
        .catch(err => {
            console.warn('Tidak ada log atau error terjadi:', err);
            toDataURL(logoUrl, function(base64Logo) {
                // Tetap jalankan dengan logs kosong jika gagal fetch
                createPdfContent(doc, base64Logo, [], requestId, requestTicketNumber);
                exportBtn.innerHTML = originalText;
                exportBtn.disabled = false;
            });
        });
}

function createPdfContent(doc, base64Logo, logs, requestId, requestTicketNumber) {
    const primaryColor = '#3498db';
    const textColor = '#333333';
    const pageMargin = 15;
    const lineHeight = 7;
    let yPosition = 35; // Starting Y position

    addSingleHeader(doc, base64Logo, requestTicketNumber); // Tambahkan header di halaman pertama

    /* Add logo if available
    if (base64Logo) {
        try {
            const pageWidth = doc.internal.pageSize.getWidth();
            doc.addImage(base64Logo, 'JPEG', pageWidth - 55, 5, 40, 25);
        } catch (e) {
            console.error('Failed to add logo:', e);
        }
    }

    // Add header
    doc.setFontSize(16);
    doc.setTextColor(primaryColor);
    doc.text(`Detail Permintaan #${requestTicketNumber}`, pageMargin, 25);
    doc.setDrawColor(primaryColor);
    doc.setLineWidth(0.5);
    doc.line(pageMargin, 30, 195, 30);*/
    
    // Set default text style
    doc.setFontSize(10);
    doc.setTextColor(textColor);

    // Main Information
    doc.setFont('helvetica', 'bold');
    doc.text('Informasi Permintaan', pageMargin, yPosition);
    doc.setFont('helvetica', 'normal');
    
    const infoLines = [
        `Tanggal: ${document.getElementById('modalDate').textContent}`,
        `User: ${document.getElementById('modalUser').textContent}`,
        `Unit: ${document.getElementById('modalUnit').textContent}`,
        `No. HP: ${document.getElementById('modalPhone').textContent}`,
        `Lokasi Perangkat: ${document.getElementById('modalLocation').textContent}`
    ];

    infoLines.forEach(line => {
        yPosition += lineHeight;
        doc.text(line, pageMargin, yPosition);
    });

    // Status Section
    doc.setFont('helvetica', 'bold');
    doc.text('Status Permintaan', 105, 40);
    doc.setFont('helvetica', 'normal');
    
    const status = document.getElementById('modalStatus').textContent;
    const statusWidth = doc.getStringUnitWidth(status) * 5 + 5;
    doc.setFillColor(getStatusColor(status, true));
    doc.roundedRect(105, 43, statusWidth, 8, 2, 2, 'F');
    doc.setTextColor(getStatusColor(status, false));
    doc.text(status, 105 + (statusWidth/2), 48, { align: 'center' });
    doc.setTextColor(textColor);
    
    // Categories Section
    yPosition += 15;
    doc.setFont('helvetica', 'bold');
    doc.text('Kategori Permintaan', pageMargin, yPosition);
    doc.setFont('helvetica', 'normal');

    document.querySelectorAll('#modalCategories > div').forEach(catRow => {
        const label = catRow.querySelector('strong')?.textContent.replace(':', '').trim();
        const value = catRow.textContent.split(':')[1]?.trim();
        if (label && value) {
            yPosition += lineHeight;
            doc.text(`• ${label}: ${value}`, pageMargin + 5, yPosition);
        }
    });
    
    // Description Section
    yPosition += 12;
    doc.setFont('helvetica', 'bold');
    doc.text('Deskripsi Masalah', pageMargin, yPosition);
    doc.setFont('helvetica', 'normal');
    
    const detail = document.getElementById('modalDetail').textContent;
    const splitDetail = doc.splitTextToSize(detail, 180);
    yPosition += lineHeight;
    doc.text(splitDetail, pageMargin, yPosition);
    yPosition += splitDetail.length * lineHeight;
    
    // Photo Evidence Section
    const photoEl = document.getElementById('modalPhoto');
    const photoSrc = photoEl?.src || '';
    const isPhotoVisible = !photoEl.classList.contains('d-none') && photoSrc && !photoSrc.includes('empty');

    yPosition += 5;
    doc.setFont('helvetica', 'bold');
    doc.text('Foto Bukti', pageMargin, yPosition);
    doc.setFont('helvetica', 'normal');
    yPosition += lineHeight;

    if (isPhotoVisible) {
        toDataURL(photoSrc, function(base64Img) {
            const img = new Image();
            img.src = base64Img;
            
            img.onload = function() {
                const pageWidth = doc.internal.pageSize.getWidth() - 30; // Margin kiri-kanan 15mm
                const maxHeight = 80; // Tinggi maksimum dalam mm
                
                // Hitung ukuran proporsional
                let imgWidth = img.width;
                let imgHeight = img.height;
                const ratio = imgHeight / imgWidth;
                
                if (imgWidth > pageWidth) {
                    imgWidth = pageWidth;
                    imgHeight = imgWidth * ratio;
                }
                
                if (imgHeight > maxHeight) {
                    imgHeight = maxHeight;
                    imgWidth = imgHeight / ratio;
                }
                
                const imgX = (doc.internal.pageSize.getWidth() - imgWidth) / 2;
                
                // Periksa jika gambar akan melebihi halaman
                if (yPosition + imgHeight > doc.internal.pageSize.getHeight() - 30) {
                    doc.addPage();
                    addSingleHeader(doc, base64Logo, requestTicketNumber); // Tambahkan header setiap halaman baru
                    yPosition = 30;
                }
                
                doc.setDrawColor(200);
                doc.setLineWidth(0.5);
                doc.rect(imgX - 2, yPosition - 2, imgWidth + 4, imgHeight + 4);
                doc.addImage(base64Img, 'PNG', imgX, yPosition, imgWidth, imgHeight);
                
                yPosition += imgHeight + 10;
                addLogsSection(doc, logs, yPosition, requestId, requestTicketNumber);
            };
        }, 5000);
    } else {
        doc.text('- Tidak tersedia -', pageMargin, yPosition);
        yPosition += lineHeight + 5;
        addLogsSection(doc, logs, yPosition, requestId, requestTicketNumber);
    }
}

function addLogsSection(doc, logs, yPosition, requestId, requestTicketNumber, base64Logo) {
    const pageMargin = 15;
    const lineHeight = 7;
    const footerStartY = 280;
    const minGapBeforeFooter = 15;
    const sectionTitleHeight = lineHeight + 5; // space judul + margin bawah

    // Hitung total tinggi awal section log
    let estimatedHeight = sectionTitleHeight;

    if (logs && logs.length > 0) {
        const groupedLogs = {};
        logs.forEach(log => {
            const date = new Date(log.waktu).toLocaleDateString('id-ID');
            if (!groupedLogs[date]) groupedLogs[date] = [];
            groupedLogs[date].push(log);
        });

        for (const [_, dateLogs] of Object.entries(groupedLogs)) {
            estimatedHeight += lineHeight; // untuk tanggal
            dateLogs.forEach(log => {
                let lines = 2 + (log.username ? 1 : 0); // waktu+aksi, status, oleh
                estimatedHeight += lines * lineHeight;
            });
            estimatedHeight += 5; // jarak antar group tanggal
        }
    } else {
        estimatedHeight += lineHeight;
    }

    // Cek apakah cukup ruang di halaman sekarang
    const remainingSpace = footerStartY - yPosition - minGapBeforeFooter;
    if (estimatedHeight > remainingSpace) {
        doc.addPage();
        addSingleHeader(doc, base64Logo, requestTicketNumber);
        yPosition = 40;
    }

    // Judul
    doc.setFont('helvetica', 'bold');
    doc.text('Riwayat Permintaan', pageMargin, yPosition);
    doc.setFont('helvetica', 'normal');
    yPosition += lineHeight;

    // Isi Log
    if (logs && logs.length > 0) {
        const logsByDate = {};
        logs.forEach(log => {
            const date = new Date(log.waktu).toLocaleDateString('id-ID');
            if (!logsByDate[date]) logsByDate[date] = [];
            logsByDate[date].push(log);
        });

        for (const [date, dateLogs] of Object.entries(logsByDate)) {
            if (yPosition > (footerStartY - minGapBeforeFooter - lineHeight * 3)) {
                doc.addPage();
                addSingleHeader(doc, base64Logo, requestTicketNumber);
                yPosition = 40;
            }

            doc.setFont('helvetica', 'bold');
            doc.text(date, pageMargin, yPosition);
            doc.setFont('helvetica', 'normal');
            yPosition += lineHeight;

            for (const log of dateLogs) {
                const neededLines = 2 + (log.username ? 1 : 0);
                if (yPosition > (footerStartY - minGapBeforeFooter - neededLines * lineHeight)) {
                    doc.addPage();
                    addSingleHeader(doc, base64Logo, requestTicketNumber);
                    yPosition = 40;
                }

                const time = new Date(log.waktu).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
                const action = log.action || 'Status Diubah';

                doc.text(`• ${time} - ${action}`, pageMargin + 5, yPosition);
                yPosition += lineHeight;

                if (log.status_lama && log.status_baru) {
                    doc.text(`  ${log.status_lama} → ${log.status_baru}`, pageMargin + 10, yPosition);
                    yPosition += lineHeight;
                }

                if (log.username) {
                    doc.setFontSize(8);
                    doc.text(`  oleh: ${log.username}`, pageMargin + 10, yPosition);
                    doc.setFontSize(10);
                    yPosition += lineHeight;
                }
            }

            yPosition += 5;
        }
    } else {
        doc.text('- Tidak ada riwayat -', pageMargin + 5, yPosition);
        yPosition += lineHeight;
    }

    addFooterAndSave(doc, requestId, requestTicketNumber);
}

// Improved toDataURL with timeout
function toDataURL(url, callback, timeout = 3000) {
    const xhr = new XMLHttpRequest();
    const timer = setTimeout(() => {
        xhr.abort();
        callback(null);
    }, timeout);
    
    xhr.onload = function() {
        clearTimeout(timer);
        if (this.status === 200) {
            const reader = new FileReader();
            reader.onloadend = () => callback(reader.result);
            reader.readAsDataURL(xhr.response);
        } else {
            callback(null);
        }
    };
    xhr.onerror = () => {
        clearTimeout(timer);
        callback(null);
    };
    xhr.open('GET', url);
    xhr.responseType = 'blob';
    xhr.send();
}

function addSingleHeader(doc, base64Logo, requestTicketNumber) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageMargin = 15;
  const primaryColor = [0, 82, 158]; // Dark blue (KAI brand color)
  const secondaryColor = [200, 200, 200]; // Light gray

  // Company name section
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryColor);
  doc.text('PT. KAI Wisata – Sistem Permintaan Layanan IT', pageMargin, 12);
  
  // Logo (right aligned)
  if (base64Logo) {
    try {
      doc.addImage(
        base64Logo, 
        'JPEG', 
        pageWidth - 40, 
        10, // Slightly higher position
        30, 
        15,
        undefined,
        'FAST' // Faster rendering
      );
    } catch (e) {
      console.error('Gagal menambahkan logo header:', e);
    }
  }

  // Document title with ticket number
  doc.setFontSize(14); // Slightly larger
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(40, 40, 40); // Dark gray for better readability
  doc.text(`Detail Permintaan #${requestTicketNumber}`, pageMargin, 22);

  // Decorative lines (double border effect)
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(0.8); // Thicker primary line
  doc.line(pageMargin, 26, pageWidth - pageMargin, 26);
  
  doc.setDrawColor(...secondaryColor);
  doc.setLineWidth(0.3); // Thin secondary line
  doc.line(pageMargin, 26.5, pageWidth - pageMargin, 26.5);
  
  // Reset text settings
  doc.setFontSize(10);
  doc.setTextColor(40, 40, 40);
}

function addFooterAndSave(doc, requestId, requestTicketNumber) {
  const totalPages = doc.internal.getNumberOfPages();
  const footerY = doc.internal.pageSize.getHeight() - 10; // Dynamic position
  const pageMargin = 15;
  const primaryColor = [0, 82, 158]; // Matching header color
  const lightColor = [220, 220, 220];

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    
    // Footer border (double line)
    doc.setDrawColor(...lightColor);
    doc.setLineWidth(0.5);
    doc.line(
      pageMargin, 
      footerY - 15, 
      doc.internal.pageSize.getWidth() - pageMargin, 
      footerY - 15
    );
    
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.3);
    doc.line(
      pageMargin, 
      footerY - 14.5, 
      doc.internal.pageSize.getWidth() - pageMargin, 
      footerY - 14.5
    );

    // Footer text with improved formatting
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100); // Dark gray
    
    // Left-aligned text with formatted date
    doc.text(
      `Dokumen dicetak: ${new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })}`, 
      pageMargin, 
      footerY - 5
    );
    
    // Right-aligned page info
    doc.setTextColor(...primaryColor); // Brand color for page numbers
    doc.text(
      `Halaman ${i} dari ${totalPages}`,
      doc.internal.pageSize.getWidth() - pageMargin,
      footerY - 5,
      { align: 'right' }
    );
  }
  
  // File naming with timestamp
  doc.save(`Permintaan_${requestTicketNumber}.pdf`);
}

function getStatusColor(status, isBackground) {
  status = (status || '').toString().toLowerCase(); // ✅ memastikan status adalah string

  if (status.includes('complete')) {
    return isBackground ? '#d4edda' : '#155724';
  } else if (status.includes('progress') || status.includes('in-progress')) {
    return isBackground ? '#fff3cd' : '#856404';
  } else if (status.includes('cancel')) {
    return isBackground ? '#f8d7da' : '#721c24';
  } else if (status.includes('pending')) {
    return isBackground ? '#cce5ff' : '#004085';
  }
  return isBackground ? '#e2e3e5' : '#383d41';
}

// pagination
function paginateTable(rowsPerPage, table) {
  const tbody = table.querySelector('tbody');
  const rows = Array.from(tbody.querySelectorAll('tr')).filter(row => row.style.display !== 'none');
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
    // console.log(`Menampilkan baris ${(page - 1) * rowsPerPage} sampai ${page * rowsPerPage}`);

    rows.forEach((row, index) => {
      if (index >= (page - 1) * rowsPerPage && index < page * rowsPerPage) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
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