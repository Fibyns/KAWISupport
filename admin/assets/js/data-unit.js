// ===============================
// Inisialisasi ketika DOM siap
// ===============================
$(document).ready(function () {
  // Load data ke tabel saat halaman dimuat
  loadUnits();

  // Tombol simpan unit
  $('#saveUnit').click(saveUnit);

  // Tombol hapus (delegasi event)
  $('#unitTable').on('click', '.delete-btn', function () {
    const id = $(this).data('id');
    deleteUnit(id);
  });

  // Tombol edit (delegasi event)
  $('#unitTable').on('click', '.edit-btn', function () {
    const id = $(this).data('id');
    editUnit(id);
  });
});

// ===============================
// Inisialisasi Modal Bootstrap
// ===============================
document.addEventListener('DOMContentLoaded', function () {
  const unitModal = new bootstrap.Modal(document.getElementById('unitModal'));

  // Tombol untuk buka modal tambah unit
  const addBtn = document.getElementById('addUnitBtn');
  if (addBtn) {
    addBtn.addEventListener('click', function () {
      document.getElementById('unitForm').reset();
      document.getElementById('unit_id').value = ''; // Clear hidden ID input (jika ada)
      unitModal.show();
    });
  }

  // Reset form saat modal ditutup
  const modalElement = document.getElementById('unitModal');
  if (modalElement) {
    modalElement.addEventListener('hidden.bs.modal', function () {
      // Hapus backdrop jika tersisa
      document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());

      // Reset style body
      document.body.style.overflow = 'auto';
      document.body.style.paddingRight = '0';

      // Reset form
      document.getElementById('unitForm').reset();
    });
  }

  // Tangani submit form
  const formElement = document.getElementById('unitForm');
  if (formElement) {
    formElement.addEventListener('submit', function (e) {
      e.preventDefault();
      saveUnit(); // Simpan data
    });
  }
});

function loadUnits() {
  fetch('/kawisataA/admin/assets/php/data-unit.php?action=read')
    .then(res => res.json())
    .then(data => {
      const tbody = document.getElementById('unitBody');
      tbody.innerHTML = ''; // kosongkan isi tabel
      
      if (Array.isArray(data) && data.length > 0) {
        data.forEach((unit, index) => {
          const row = document.createElement('tr');
          row.innerHTML = `
            <td>${index + 1}</td>
            <td>${unit.nama_unit}</td>
            <td>
              <button class="icon-btn edit-btn" data-id="${unit.id}" title="Edit">
                <i class="fas fa-pencil-alt text-warning"></i>
              </button>
              <button class="icon-btn delete-btn" data-id="${unit.id}" title="Hapus">
                <i class="fas fa-trash-alt text-danger"></i>
              </button>
            </td>
          `;
          tbody.appendChild(row);
        });
      } else {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="3">Tidak ada data yang tersedia</td>`;
        tbody.appendChild(row);
      }
    })
    .catch(error => {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Gagal memuat data',
        timer: 2000,
        showConfirmButton: false
      });
      console.error('Fetch error:', error);
    });
}

function saveUnit() {
  const formData = new FormData(document.getElementById('unitForm'));
  const id = formData.get('id');
  formData.append('action', id ? 'update' : 'create');

  fetch('/kawisataA/admin/assets/php/data-unit.php', {
    method: 'POST',
    body: formData
  })
  .then(response => response.json())
  
  .then(data => {
    if (data.success) {
      // Tutup modal dengan benar
      const modal = bootstrap.Modal.getInstance(document.getElementById('unitModal'));
      modal.hide();
      
      // Hapus backdrop secara manual jika diperlukan
      document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
      
      // Reset style body
      document.body.style.overflow = 'auto';
      document.body.style.paddingRight = '0';
      
      // Tampilkan notifikasi
      Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: data.message,
        timer: 2000,
        showConfirmButton: false
      });
      
      // Refresh data
      loadUnits();
    }
  })
  .catch(error => {
    console.error('Error:', error);
    Swal.fire('Error', 'Gagal menyimpan data', 'error');
  });
}

function editUnit(id) {
  fetch('/kawisataA/admin/assets/php/data-unit.php?action=get&id=' + id)
    .then(response => {
      if (!response.ok) {
        throw new Error('Failed to fetch unit data');
      }
      return response.json();
    })
    .then(data => {
      if (data) {
        document.getElementById('unit_id').value = data.id;
        document.getElementById('nama_unit').value = data.nama_unit;
        document.getElementById('unitModalLabel').textContent = 'Edit Unit';
        const modal = new bootstrap.Modal(document.getElementById('unitModal'));
        modal.show();
      }
    })
    .catch(error => {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Gagal memuat data unit'
      });
      console.error('Fetch error:', error);
    });

}

function deleteUnit(id) {
  Swal.fire({
    title: 'Konfirmasi Hapus Unit?',
    text: 'Apakah Anda yakin ingin menghapus Unit ini!',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Ya, Hapus!',
    cancelButtonText: 'Batal'
  }).then((result) => {
    if (result.isConfirmed) {
      fetch('/kawisataA/admin/assets/php/data-unit.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          action: 'delete',
          id: id
        })
      })
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then(response => {
        if (response.success) {
          Swal.fire({
            icon: 'success',
            title: 'Hapus!',
            text: response.message,
            timer: 2000,
            showConfirmButton: false
          });
          loadUnits(); // panggil ulang fungsi untuk refresh tabel
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: response.message || 'Failed to delete'
          });
        }
      })
      .catch(error => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Gagal menghapus unit'
        });
        console.error('Fetch error:', error);
      });
    }
  });
}

function closeModal() {
  $('#unitModal').modal('hide'); // jQuery
  document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
  document.body.classList.remove('modal-open');
  document.body.style.overflow = 'auto';
}