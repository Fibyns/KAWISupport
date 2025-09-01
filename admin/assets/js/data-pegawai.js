let editModal;

document.addEventListener('DOMContentLoaded', function () {
  loadUnits();
  loadAccountTable();
  setupPasswordToggle();
  setupModalEvents();
  setupFormValidation();

  // Tambahkan ini untuk pastikan tombol bekerja
  document.getElementById('saveEmployee').addEventListener('click', saveAccount);
});

function setupPasswordToggle() {
  const toggleBtn = document.getElementById('togglePassword');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', function() {
      const passwordInput = document.getElementById('password');
      if (passwordInput) {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        this.querySelector('i').classList.toggle('mdi-eye');
        this.querySelector('i').classList.toggle('mdi-eye-off');
      }
    });
  }
}

function setupModalEvents() {
  const modal = document.getElementById('registerModal');
  if (!modal) return;

  modal.addEventListener('hidden.bs.modal', function () {
    resetFormState();
    modal.setAttribute('inert', '');
    setTimeout(() => document.activeElement.blur(), 100);
  });

  modal.addEventListener('shown.bs.modal', function () {
    modal.removeAttribute('inert');
    const firstInput = modal.querySelector('input:not([type=hidden])');
    if (firstInput) firstInput.focus();
  });
}

function setupFormValidation() {
  const form = document.getElementById('employeeForm');
  if (!form) return;

  // Add required
  //  field indicators
  const requiredFields = form.querySelectorAll('[required]');
  requiredFields.forEach(field => {
    const label = form.querySelector(`label[for="${field.id}"]`);
    if (label && !label.innerHTML.includes('*')) {
      label.innerHTML += ' <span class="text-danger">*</span>';
    }
  });

  // Real-time validation
  form.addEventListener('input', function(e) {
    if (e.target.hasAttribute('required') && e.target.value.trim()) {
      e.target.classList.remove('is-invalid');
    }
  });
}

function resetFormState() {
  const form = document.getElementById('employeeForm');
  form.reset();

  // Reset password field
  const passwordInput = document.getElementById('password');
  if (passwordInput) {
    passwordInput.required = true;
    passwordInput.placeholder = '';
    passwordInput.setAttribute('pattern', '^(?=.*[A-Za-z])(?=.*\\d)(?=.*[@$!%*#?&])[A-Za-z\\d@$!%*#?&]{8,}$');
    passwordInput.type = 'password';

    const passwordText = passwordInput.closest('.mb-3').querySelector('.form-text');
    if (passwordText) {
      passwordText.textContent = 'Minimal 8 karakter, kombinasi huruf, angka dan karakter khusus (@$!%*#?&)';
    }
  }

  document.getElementById('statusSwitch').checked = true; // default: Aktif

  // Reset form mode
  form.removeAttribute('data-edit-mode');
  form.removeAttribute('data-edit-id');

  document.getElementById('saveEmployee').textContent = 'Simpan';
  document.getElementById('registerModalLabel').textContent = 'Tambah Pegawai Baru';
}

function loadUnits() {
  fetch('/kawisataA/admin/assets/php/data-unit.php?action=read')
    .then(res => {
      if (!res.ok) throw new Error('Network response was not ok');
      return res.json();
    })
    .then(units => {
      const select = document.getElementById('unit_id');
      if (select) {
        select.innerHTML = '<option value="">Pilih Unit</option>';
        units.forEach(unit => {
          const opt = document.createElement('option');
          opt.value = unit.nama_unit;
          opt.textContent = unit.nama_unit;
          select.appendChild(opt);
        });
      }
    })
    .catch(error => {
      console.error('Fetch error:', error);
      showError('Gagal memuat data unit');
    });
}

function validateForm() {
  const form = document.getElementById('employeeForm');
  const requiredFields = form.querySelectorAll('[required]');

  // Cek required field satu per satu
  for (const field of requiredFields) {
    if (!field.value.trim()) {
      field.classList.add('is-invalid');
      const labelMap = {
        username: 'Username',
        nipp: 'NIPP',
        unit_id: 'Unit',
        nohp: 'No HP',
        email: 'Email',
        password: 'Password'
      };
      Swal.fire('Error', `${labelMap[field.name] || field.name} wajib diisi`, 'error');
      return false;
    } else {
      field.classList.remove('is-invalid');
    }
  }

  // Validasi NIPP hanya angka
  const nipp = document.getElementById('nipp');
  if (!/^\d+$/.test(nipp.value.trim())) {
    nipp.classList.add('is-invalid');
    Swal.fire('Error', 'NIPP harus berupa angka tanpa huruf atau simbol', 'error');
    return false;
  }

  // Validasi No HP 10-15 digit angka
  const phone = document.getElementById('nohp');
  if (!/^\d{10,15}$/.test(phone.value.trim())) {
    phone.classList.add('is-invalid');
    Swal.fire('Error', 'No HP harus terdiri dari 10–15 digit angka', 'error');
    return false;
  }

  // Validasi Email
  const email = document.getElementById('email');
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email.value.trim())) {
    email.classList.add('is-invalid');
    Swal.fire('Error', 'Format email tidak valid', 'error');
    return false;
  }

  // Validasi Password
  const password = document.getElementById('password');
  const isEditMode = form.hasAttribute('data-edit-mode');

  // Jika create, password wajib
  if (!isEditMode && !password.value.trim()) {
    password.classList.add('is-invalid');
    Swal.fire('Error', 'Password wajib diisi', 'error');
    return false;
  }

  // Kalau password diisi, validasi pola
  if (password.value && !/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&]).{8,}$/.test(password.value.trim())) {
    password.classList.add('is-invalid');
    Swal.fire('Error', 'Password minimal 8 karakter dan mengandung huruf, angka, simbol', 'error');
    return false;
  }

  return true;
}

function saveAccount() {
  console.log("Tombol Simpan ditekan");
  
  if (!validateForm()) {
    return;
  }
  
  const form = document.getElementById('employeeForm');
  const isEditMode = form.hasAttribute('data-edit-mode');

  // 🔐 Validasi browser sebelum submit
  if (!form.checkValidity()) {
    form.reportValidity(); // munculkan pesan validasi dari browser
    return;
  }

  const formData = {
    action: isEditMode ? 'update' : 'create',
    id: isEditMode ? form.getAttribute('data-edit-id') : '',
    username: document.getElementById('username').value.trim(),
    nipp: document.getElementById('nipp').value.trim(),
    unit: document.getElementById('unit_id').value,
    nohp: document.getElementById('nohp').value.trim(),
    email: document.getElementById('email').value.trim(),
    password: document.getElementById('password').value.trim(),
    status_aktif: document.getElementById('statusSwitch').checked ? 'Aktif' : 'Non-Aktif'
  };

  // ⚠️ Khusus untuk update, kalau password kosong → hapus dari data
  if (isEditMode && !formData.password) {
    delete formData.password;
  }

  fetch('/kawisataA/admin/assets/php/data-pegawai.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(formData)
  })
    .then(res => res.text()) // ambil respons mentah sebagai string
    .then(text => {
      console.log('Raw response:', text); // cek output dari PHP
      return JSON.parse(text); // parse manual (biar error terlihat jelas)
    })
    .then(response => {
      if (response.success) {
        showSuccess(response.message);
        bootstrap.Modal.getInstance(document.getElementById('registerModal')).hide();
        loadAccountTable();
      } else {
        showError(response.message);
      }
    })
    .catch(error => {
      console.error('Error:', error);
      showError('Terjadi kesalahan pada server');
    });
}

function loadAccountTable() {
  fetch('/kawisataA/admin/assets/php/data-pegawai.php?action=read')
    .then(res => {
      if (!res.ok) throw new Error('Network response was not ok');
      return res.json();
    })
    .then(data => {
      const tbody = document.getElementById('pegawaiTableBody');
      if (!tbody) return;
      
      tbody.innerHTML = '';
      
      if (!Array.isArray(data) || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">Tidak ada data yang tersedia</td></tr>';
        return;
      }

      data.forEach((acc, index) => {
        const status = (acc.status_aktif === 'Aktif') ? 'Aktif' : 'Non-Aktif';

        const statusBadge = `
          <span class="badge-status ${status === 'Aktif' ? 'badge-aktif' : 'badge-non-aktif'}">
              ${status}
          </span>
        `;
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${index + 1}</td>
          <td>${acc.username}</td>
          <td>${acc.email}</td>
          <td>${acc.nipp}</td>
          <td>${acc.unit}</td>
          <td>${acc.nohp || '-'}</td>
          <td>${statusBadge}</td> <!-- Tambahan -->
          <td>
            <button class="icon-btn edit-btn" data-id="${acc.id}" title="Edit">
              <i class="fas fa-pencil-alt text-warning"></i>
            </button>
          </td>

        `;
        tbody.appendChild(tr);
      });

      // Use event delegation for dynamic buttons
      tbody.addEventListener('click', function(e) {
        const editBtn = e.target.closest('.edit-btn');
        const deleteBtn = e.target.closest('.delete-btn');
        
        if (editBtn) {
          editAccount(editBtn.dataset.id);
        } else if (deleteBtn) {
          deleteAccount(deleteBtn.dataset.id);
        }
      });
    })
    .catch(err => {
      console.error('Gagal load akun:', err);
      showError('Gagal memuat data akun');
    });
}

function editAccount(id) {
  fetch(`/kawisataA/admin/assets/php/data-pegawai.php?action=get&id=${id}`)
    .then(res => {
      if (!res.ok) throw new Error('Network response was not ok');
      return res.json();
    })
    .then(data => {
      if (!data) throw new Error('No data received');

      // Set form data
      document.getElementById('username').value = data.username || '';
      document.getElementById('nipp').value = data.nipp || '';
      document.getElementById('unit_id').value = data.unit || '';
      document.getElementById('nohp').value = data.nohp || '';
      document.getElementById('email').value = data.email || '';

      // Set for status aktif
      const statusSwitch = document.getElementById('statusSwitch');
      if (statusSwitch) {
        statusSwitch.checked = (data.status_aktif === 'Aktif');
      }

      // Handle password field for edit mode
      const passwordInput = document.getElementById('password');
      if (passwordInput) {
        passwordInput.removeAttribute('required');
        passwordInput.removeAttribute('pattern');
        passwordInput.placeholder = 'Kosongkan jika tidak ingin mengubah';
        
        const passwordText = passwordInput.closest('.mb-3').querySelector('.form-text');
        if (passwordText) {
          passwordText.textContent = 'Biarkan kosong untuk mempertahankan password lama';
        }
      }

      // Set edit mode
      const form = document.getElementById('employeeForm');
      form.setAttribute('data-edit-mode', 'true');
      form.setAttribute('data-edit-id', id);
      
      // Update UI
      document.getElementById('saveEmployee').textContent = 'Update';
      document.getElementById('registerModalLabel').textContent = 'Edit Data Pegawai';
      
      // Show modal
      new bootstrap.Modal(document.getElementById('registerModal')).show();
    })
    .catch(err => {
      console.error('Gagal memuat data akun:', err);
      showError('Gagal mengambil data akun');
    });
}

function deleteAccount(id) {
  Swal.fire({
    title: 'Yakin ingin hapus akun ini?',
    text: "Data yang dihapus tidak dapat dikembalikan!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Ya, hapus!',
    cancelButtonText: 'Batal'
  }).then(result => {
    if (result.isConfirmed) {
      fetch('/kawisataA/admin/assets/php/data-pegawai.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ action: 'delete', id: id })
      })
        .then(res => {
          if (!res.ok) throw new Error('Network response was not ok');
          return res.json();
        })
        .then(response => {
          if (response.success) {
            showSuccess(response.message);
            loadAccountTable();
          } else {
            showError(response.message || 'Gagal menghapus akun');
          }
        })
        .catch(err => {
          console.error('Gagal hapus akun:', err);
          showError('Gagal menghapus akun');
        });
    }
  });
}

// Helper functions
function showError(message) {
  Swal.fire({
    icon: 'error',
    title: 'Error',
    text: message,
    timer: 2000
  });
}

function showSuccess(message) {
  Swal.fire({
    icon: 'success',
    title: 'Berhasil',
    text: message,
    timer: 2000,
    showConfirmButton: false
  });
}