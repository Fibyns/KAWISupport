// Simpan workbook global supaya bisa dipakai saat klik Download Excel
let globalWorkbook = null;
let currentFilteredTable = null; // Menyimpan tabel hasil filter terakhir


// Saat DOM siap
document.addEventListener('DOMContentLoaded', () => {
  const exportButton = document.getElementById('exportBtn');
  const downloadBtn = document.getElementById('downloadExcelBtn');
  const closeBtn = document.getElementById('closePreviewBtn');
  const overlay = document.getElementById('modalOverlay');

  if (exportButton) {
    exportButton.addEventListener("click", exportBtn);
  } else {
    console.warn("Tombol exportBtn tidak ditemukan.");
  }

  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      if (globalWorkbook) {
        const today = new Date();
        const formattedDate = today.toISOString().split('T')[0];
        XLSX.writeFile(globalWorkbook, `Service_Request_${formattedDate}.xlsx`);
      }
      closePreviewModal();
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", closePreviewModal);
  if (overlay) overlay.addEventListener("click", closePreviewModal);
});

function exportBtn() {
  // 1. Validasi filter
  const searchText = document.getElementById("searchFilter")?.value.toLowerCase() || '';
  const statusFilter = document.getElementById("statusFilter")?.value.toLowerCase() || 'all';
  const dateFilter = document.getElementById("dateFilter")?.value || '';

  // 2. Ambil tabel
  const originalTable = document.getElementById("tableGangguan");
  if (!originalTable) {
    alert("Tabel data tidak ditemukan!");
    return;
  }

  // 3. Clone tabel
  const cloneTable = originalTable.cloneNode(true);

  /* 4. Hapus kolom yang tidak perlu
  Array.from(cloneTable.rows).forEach(row => {
    if (row.cells.length > 9) row.deleteCell(9); // Detail
    if (row.cells.length > 8) row.deleteCell(8); // Action
  });*/

  // 5. Filter data
  const visibleRows = Array.from(cloneTable.querySelectorAll("tbody tr")).filter(row => {
    const cells = row.cells;
    const rowText = row.textContent.toLowerCase();
    const status = cells[7]?.textContent.trim().toLowerCase();
    const tanggal = cells[1]?.textContent.trim();

    const matchesSearch = !searchText || rowText.includes(searchText);
    const matchesStatus = statusFilter === 'all' || status === statusFilter;
    const matchesDate = !dateFilter || formatDateToISO(tanggal) === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  if (visibleRows.length === 0) {
    alert("Tidak ada data yang sesuai dengan filter!");
    return;
  }

  // 6. Hapus baris yang tidak lolos filter
  Array.from(cloneTable.querySelectorAll("tbody tr")).forEach(row => {
    if (!visibleRows.includes(row)) row.remove();
  });

  // 6.1 Nomor jadi berurut
  let number = 1;
  Array.from(cloneTable.querySelectorAll("tbody tr")).forEach(row => {
    if (row.cells.length > 0) {
      row.cells[0].textContent = number++;
    }
  });

  // 7. Buat workbook & simpan global
  globalWorkbook = XLSX.utils.table_to_book(cloneTable, {
    sheet: "Service Request"
  });

  // 8. Tampilkan preview modal
  showPreviewModal(cloneTable);
}

function showPreviewModal(tableElement) {
  const previewContent = document.getElementById("previewContent");
  if (!previewContent) {
    alert("Container previewContent tidak ditemukan!");
    return;
  }

  previewContent.innerHTML = "";

  const previewTable = tableElement.cloneNode(true);
  previewTable.style.width = "100%";
  previewTable.style.borderCollapse = "collapse";
  previewTable.querySelectorAll("th, td").forEach(cell => {
    cell.style.border = "1px solid #ccc";
    cell.style.padding = "6px 8px";
  });

  document.getElementById("previewModal").style.display = "block";
  document.getElementById("modalOverlay").style.display = "block";
  previewContent.appendChild(previewTable);
}

function closePreviewModal() {
  globalWorkbook = null;
  document.getElementById("previewModal").style.display = "none";
  document.getElementById("modalOverlay").style.display = "none";
}

// Helper untuk format tanggal
function formatDateToISO(dateString) {
  if (!dateString) return '';

  const parsedDate = new Date(dateString);
  if (isNaN(parsedDate)) {
    const [day, month, year] = dateString.split(/[/-]/);
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  return parsedDate.toISOString().split('T')[0];
}