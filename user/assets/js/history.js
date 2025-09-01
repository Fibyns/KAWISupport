let filterTable;

document.addEventListener('DOMContentLoaded', () => {
  const savedSearch = localStorage.getItem('historySearchTerm');
  const savedStatus = localStorage.getItem('historystatusHistory');
  const savedDate = localStorage.getItem('historydateHistory');

  if (savedSearch) document.getElementById('searchHistory').value = savedSearch;
  if (savedStatus) document.getElementById('statusHistory').value = savedStatus;
  if (savedDate) document.getElementById('dateHistory').value = savedDate;

  filterTable = function () {
      const searchTerm = document.getElementById('searchHistory').value.toLowerCase();
      const selectedStatus = document.getElementById('statusHistory').value.toLowerCase();
      const selectedDate = document.getElementById('dateHistory').value;

      localStorage.setItem('historySearchTerm', searchTerm);
      localStorage.setItem('historystatusHistory', selectedStatus);
      localStorage.setItem('historydateHistory', selectedDate);

      const tableRows = document.querySelectorAll("#historyTable tr");
      let rowNumber = 1; // Counter untuk nomor urut

      tableRows.forEach(row => {
          if (!row.querySelector('td')) return; // Skip header row

          const rowText = row.textContent.toLowerCase();
          const statusCell = row.querySelector('td:nth-child(6)');
          const statusText = statusCell ? statusCell.textContent.toLowerCase() : '';
          const dateCell = row.querySelector('td:nth-child(2)');
          const dateText = dateCell ? dateCell.getAttribute('data-date') : '';

          const matchSearch = searchTerm === '' || rowText.includes(searchTerm);
          const matchStatus = selectedStatus === "" || statusText === selectedStatus;
          const matchDate = selectedDate === "" || dateText === selectedDate;

          if (matchSearch && matchStatus && matchDate) {
              // Update nomor urut untuk baris yang ditampilkan
              const numberCell = row.querySelector('td:first-child');
              if (numberCell) {
                  numberCell.textContent = rowNumber++;
              }
              row.style.display = "";
          } else {
              row.style.display = "none";
          }
      });
      // Panggil ulang pagination agar sesuai hasil filter
      paginateTable(10, document.getElementById('TableHistory'));
  };

  document.getElementById('searchHistory').addEventListener('input', filterTable);
  document.getElementById('statusHistory').addEventListener('change', filterTable);
  document.getElementById('dateHistory').addEventListener('change', filterTable);

  filterTable();
});

$(document).ready(function () {
  function loadHistory() {
    $.ajax({
      url: '../../../user/assets/php/history.php',
      method: 'GET',
      dataType: 'json',
      success: function (data) {
        let tableContent = '';
        data.forEach(function (item, index) {
          const statusClass = item.status.toLowerCase().replace(' ', '-');
          const showActions = item.status.toLowerCase().trim() === 'pending';

          const dateOnly = item.created_at.split(' ')[0]; // "2025-06-09 08:00:00" → "2025-06-09"

          const categories = [];
          if (item.network) categories.push('Network');
          if (item.software) categories.push('Software');
          if (item.hardware) categories.push('Hardware');
          if (item.teknis) categories.push('Teknis');

          const categoriesText = categories.length > 0 ? categories.join(', ') : '-';
          const fotoUrl = item.foto_bukti 
            ? `/kawisataA/user/assets/images/foto_bukti/${encodeURIComponent(item.foto_bukti)}`
            : null;

          tableContent += `
          <tr data-id="${item.id}">
            <td></td>
            <td data-date="${dateOnly}">${formatDate(item.created_at)}</td>
            <td>${categoriesText}</td>
            <td> ${fotoUrl ? `
              <img src="${fotoUrl}" alt="Foto Bukti" style=" 
              width: 35px; height: 35px; object-fit: cover; border: 3px solid #555; border-radius: 50%; cursor: pointer; " 
              onclick="previewImage('${fotoUrl}')">` : '-'} 
            </td>
            <td><span class="status ${statusClass}">${item.status}</span></td>
            <td class="text-center">
              <div class="dropdowns">
                <!-- Action Button -->
                <button class="btn btn-sm btn-action" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Action menu">
                  <i class="fas fa-ellipsis-v"></i>
                </button>
                
                <!-- Dropdown Menu -->
                <ul class="dropdown-menu dropdown-menu-end shadow-sm" style="width: 100px; max-height: 500px; overflow-y: auto;">
                  <li>
                    <a class="dropdown-item detail-btn" href="#">
                      <i class="fas fa-info-circle me-2 text-primary"></i>Detail
                    </a>
                  </li>
                  ${showActions ? `
                  <li>
                    <a class="dropdown-item edit-btn" href="#">
                      <i class="fas fa-pencil-alt me-2 text-warning"></i>Edit
                    </a>
                  </li>
                  <li>
                    <a class="dropdown-item delete-btn" href="#">
                      <i class="fas fa-trash-alt me-2 text-danger"></i>Hapus
                    </a>
                  </li>
                  ` : ''}
                </ul>
              </div>
            </td>
          </tr>`;
        });

        $('#historyTable').html(tableContent);
        renumberRows(); // Nomori ulang semua baris yang terlihat
        filterTable(); // Re-apply filter after loading
      },
      error: function (xhr, status, error) {
        console.log("Error: " + error);
      }
    });
    // Baru panggil pagination dgn table yang benar
    paginateTable(10, document.getElementById('TableHistory'));
  }

  // Fungsi untuk memberi nomor ulang baris yang terlihat
  function renumberRows() {
    let visibleRows = $('#historyTable tr:not(.filtered-out)');
    visibleRows.each(function(index) {
      $(this).find('.row-number').text(index + 1);
    });
  }

  loadHistory();

  $('#historyTable').on('click', '.detail-btn', function(e) {
    e.preventDefault();
    const id = $(this).closest('tr').data('id');
    showDetailModal(id);
  });

  $('#historyTable').on('click', '.delete-btn', function () {
    const id = $(this).closest('tr').data('id');

    Swal.fire({
      title: 'Yakin ingin menghapus?',
      text: 'Data akan dihapus secara permanen.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, hapus!',
      cancelButtonText: 'Batal'
    }).then((result) => {
      if (result.isConfirmed) {
        $.ajax({
          url: '../../../user/assets/php/delete.php',
          method: 'POST',
          data: { id: id },
          success: function (response) {
            Swal.fire({
              icon: 'success',
              title: 'Berhasil',
              text: 'Data berhasil dihapus.',
              timer: 2000,
              showConfirmButton: false
            });
            loadHistory();
          },
          error: function () {
            Swal.fire({
              icon: 'error',
              title: 'Gagal',
              text: 'Gagal menghapus data.',
            });
          }
        });
      }
    });
  });

  $('#historyTable').on('click', '.edit-btn', function () {
    const id = $(this).closest('tr').data('id');
    window.location.href = `../../../user/pages/edit/edit.html?id=${id}`;
  });
});

function getCategoryLabels() {
  const categories = ['network', 'software', 'hardware', 'teknis'];
  const labels = {};
  
  categories.forEach(category => {
    const select = document.getElementById(`kategori_${category}`);
    if (!select) return;
    
    labels[category] = {};
    Array.from(select.options).forEach(option => {
      if (option.value !== '-') {
        labels[category][option.value] = option.text;
      }
    });
  });
  
  return labels;
}

/**
 * Menampilkan detail permintaan ke modal
 * @param {number} id - ID permintaan yang akan diambil
 */
function showDetailModal(id) {
  $.ajax({
    url: '../../../user/assets/php/detail.php',
    method: 'GET',
    dataType: 'json',
    data: { id: id },
    success: function(data) {
      if (!data.success) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: data.message || 'Data tidak ditemukan.'
        });
        return;
      }

      // Tanggal format
      const formattedDate = formatDate(data.created_at);

      // Isi elemen modal
      $('#modalRequestId').text(data.id);
      $('#modalDate').text(formattedDate);
      $('#modalLocation').text(data.lokasi || '-');
      $('#modalDetail').text(data.detail || '-');
      $('#modalStatus').text(data.status || '-');

      // Kategori
      const categories = [];
      if (data.network) categories.push(`<strong>Network:</strong> ${data.network}`);
      if (data.software) categories.push(`<strong>Software:</strong> ${data.software}`);
      if (data.hardware) categories.push(`<strong>Hardware:</strong> ${data.hardware}`);
      if (data.teknis) categories.push(`<strong>Teknis:</strong> ${data.teknis}`);
      $('#modalCategories').html(categories.length ? categories.map(c => `<div class="mb-3">${c}</div>`).join('') : '-');


      // Foto Bukti
      const fotoUrl = data.foto_bukti
        ? `/kawisataA/user/assets/images/foto_bukti/${encodeURIComponent(data.foto_bukti)}`
        : null;

      if (fotoUrl) {
        $('#modalPhoto').attr('src', fotoUrl).removeClass('d-none');
        $('#modalPhotoEmpty').addClass('d-none');
      } else {
        $('#modalPhoto').addClass('d-none').attr('src', '');
        $('#modalPhotoEmpty').removeClass('d-none');
      }

      // Tampilkan modal
      const modal = new bootstrap.Modal(document.getElementById('detailModal'));
      modal.show();
    },
    error: function() {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Gagal mengambil data detail.'
      });
    }
  });
}

function previewImage(url) {
  Swal.fire({
    imageUrl: url,
    imageAlt: 'Foto Bukti',
    showConfirmButton: false,
    showCloseButton: true,
    width: 'auto'
  });
}

function formatDate(dateString) {
  const date = new Date(dateString.replace(" ", "T"));
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour12: true
  });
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
    console.log(`Menampilkan baris ${(page - 1) * rowsPerPage} sampai ${page * rowsPerPage}`);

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