function loadPendingUsers() {
  fetch('../../assets/php/approval.php')
    .then(res => res.json())
    .then(data => {
      const tbody = document.querySelector("#pendingTable tbody");
      tbody.innerHTML = "";
      data.forEach(user => {
        tbody.innerHTML += `
          <tr>
            <td>${user.username}</td>
            <td>${user.nipp}</td>
            <td>${user.unit}</td>
            <td>${user.jabatan}</td>
            <td>${user.nohp}</td>
            <td>${user.email}</td>
            <td>
              <button class="btn btn-primary btn-sm rounded-pill" onclick="approveUser(${user.id})">Approve</button>
            </td>
          </tr>
        `;
      });
    });
    // Baru panggil pagination dgn table yang benar
    paginateTable(10, document.getElementById('approvedTable'));
}

function loadApprovedUsers() {
  fetch('../../assets/php/approval.php?approved=1')
    .then(res => res.json())
    .then(data => {
      const tbody = document.querySelector("#approvedTable tbody");
      tbody.innerHTML = "";
      data.forEach(user => {
        tbody.innerHTML += `
          <tr>
            <td>${user.username}</td>
            <td>${user.nipp}</td>
            <td>${user.unit}</td>
            <td>${user.jabatan}</td>
            <td>${user.nohp}</td>
            <td>${user.email}</td>
            <td>${user.approved_at}</td>
            <td>${user.approved_by}</td>
            <td>
              <button class="btn btn-secondary btn-sm rounded-pill" onclick="deleteUser(${user.id})">Delete</button>
            </td>
          </tr>
        `;
      });
    });
    // Baru panggil pagination dgn table yang benar
    paginateTable(10, document.getElementById('approvedTable'));
}

function approveUser(id) {
  if (!confirm("Yakin ingin approve user ini?")) return;
  fetch('../../assets/php/approval.php', {
    method: 'POST',
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id })
  })
    .then(res => res.json())
    .then(res => {
      alert(res.message || "Approval berhasil");
      loadPendingUsers();
      loadApprovedUsers();
    });
}

function deleteUser(id) {
  if (!confirm("Yakin ingin membatalkan dan menghapus user ini secara permanen?")) return;
  fetch('../../assets/php/approval.php', {
    method: 'DELETE',
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id })
  })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      loadPendingUsers();
      loadApprovedUsers();
    })
    .catch(err => console.error("Gagal hapus user:", err));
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

loadPendingUsers();
loadApprovedUsers();