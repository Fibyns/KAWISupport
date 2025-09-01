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

    tableRows.forEach(row => {
      const rowText = row.textContent.toLowerCase();
      const statusCell = row.querySelector('td:nth-child(11)');
      const statusText = statusCell ? statusCell.textContent.toLowerCase() : '';
      const dateCell = row.querySelector('td:nth-child(2)');
      const dateText = dateCell ? dateCell.getAttribute('data-date') : '';

      const matchSearch = searchTerm === '' || rowText.includes(searchTerm);
      const matchStatus = selectedStatus === "" || statusText.includes(selectedStatus);
      const matchDate = selectedDate === "" || dateText === selectedDate;

      row.style.display = (matchSearch && matchStatus && matchDate) ? "" : "none";
    });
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
          const showActions = item.status.toLowerCase() === 'pending';

          const dateOnly = item.created_at.split(' ')[0]; // "2025-06-09 08:00:00" → "2025-06-09"


          tableContent += `
          <tr data-id="${item.id}">
            <td>${index + 1}</td>
            <td data-date="${dateOnly}">${formatDate(item.created_at)}</td>
            <td>${item.network || '-'}</td>
            <td>${item.software || '-'}</td>
            <td>${item.hardware || '-'}</td>
            <td>${item.technical || '-'}</td>
            <td>${item.merk || '-'}</td>
            <td>${item.lokasi || '-'}</td>
            <td>${item.detail || '-'}</td>
            <td>${item.alasan || '-'}</td>
            <td><span class="status ${statusClass}">${item.status}</span></td>
            <td class="wrap">
              ${showActions ? `
                <button class="btn btn-action btn-sm-action btn-primary rounded-pill edit-btn m-2">Edit</button>
                <button class="btn btn-action btn-sm-action btn-dark rounded-pill delete-btn">Hapus</button>
              ` : ''}
            </td>
          </tr>`;
        });

        $('#historyTable').html(tableContent);
        filterTable(); // Re-apply filter after loading
      },
      error: function (xhr, status, error) {
        console.log("Error: " + error);
      }
    });
  }

  loadHistory();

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

function formatDate(dateString) {
  const date = new Date(dateString.replace(" ", "T"));
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

function filterRiwayat() {
  const tbody = document.getElementById("data-body");
  const emptyMsg = document.getElementById("empty-message");
  const loading = document.getElementById("loading-indicator");

  // Tampilkan loading
  loading.style.display = "block";
  tbody.innerHTML = "";
  emptyMsg.style.display = "none";

  // Simulasi delay loading
  setTimeout(() => {
    // Contoh hasil filter (pakai hasil nyata dari fetch/filter sesungguhnya)
    const filteredData = []; // ganti ini dengan array hasil filter kamu

    loading.style.display = "none";

    if (filteredData.length === 0) {
      emptyMsg.style.display = "table-row";
    } else {
      filteredData.forEach((item, index) => {
        const row = `<tr>
          <td>${index + 1}</td>
          <td>${item.tanggal}</td>
          <td>${item.user}</td>
          <td>${item.unit}</td>
          <td>${item.kategori}</td>
          <td>${item.alasan}</td>
          <td>${item.lokasi}</td>
          <td>${item.status}</td>
        </tr>`;
        tbody.innerHTML += row;
      });
    }
  }, 800); // delay simulasi 800ms
}
