// Global variables
let allAccounts = [];
let currentPage = 1;
const accountsPerPage = 10;

// DOM Elements
const elements = {
    loadingIndicator: document.getElementById('loadingIndicator'),
    errorAlert: document.getElementById('errorAlert'),
    successAlert: document.getElementById('successAlert'),
    searchFilter: document.getElementById('searchFilter'),
    UnitFilter: document.getElementById('UnitFilter'),
    roleFilter: document.getElementById('roleFilter'),
    exportBtn: document.getElementById('exportBtn'),
    tableBody: document.getElementById('AkunTabelBody'),
    paginationControls: document.getElementById('paginationControls')
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    ['UnitFilter', 'unit_idRegis', 'unit_idEdit'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            populateUnitOptions(el);
        } else {
            console.warn(`⚠️ Dropdown dengan ID '${id}' tidak ditemukan`);
        }
    });

    ['statusSwitchRegis', 'statusSwitchEdit'].forEach(id => {
    const switchInput = document.getElementById(id);
    if (switchInput) {
        const label = document.querySelector(`label[for="${id}"]`);
        switchInput.addEventListener('change', () => {
        label.textContent = switchInput.checked ? 'Aktif' : 'Non-Aktif';
        });
    }
    });


    loadAccounts();
    setupEventListeners();
    setupTogglePasswordButtons();
});

// Setup all event listeners
function setupEventListeners() {
    // Real-time search filter with debounce
    elements.searchFilter.addEventListener('input', debounce(function() {
        currentPage = 1; // Reset to first page when filtering
        renderTable();
        renderPagination();
    }, 300));

    // Unit filter change
    elements.UnitFilter.addEventListener('change', function() {
        currentPage = 1;
        renderTable();
        renderPagination();
    });

    // Role filter change
    elements.roleFilter.addEventListener('change', function() {
        currentPage = 1;
        renderTable();
        renderPagination();
    });

    // Export button
    //elements.exportBtn.addEventListener('click', exportToExcel);
}

function populateUnitOptionsWithSelected(selectElement, selectedValue) {
    fetch('/kawisataA/super_admin/assets/php/manajemen-akun.php?action=get_units')
        .then(res => res.json())
        .then(data => {
            if (data.success && Array.isArray(data.units)) {
                selectElement.innerHTML = `<option value="">Pilih Unit</option>`;
                data.units.forEach(unit => {
                    const option = document.createElement('option');
                    option.value = unit.nama_unit;
                    option.textContent = unit.nama_unit;
                    if (unit.nama_unit === selectedValue) {
                        option.selected = true;
                    }
                    selectElement.appendChild(option);
                });
            }
        });
}

// Load units for filter dropdown
async function populateUnitOptions(selectElement) {
    if (!selectElement) {
        console.warn('⚠️ selectElement tidak ditemukan saat load unit.');
        return;
    }

    try {
        const response = await fetch('/kawisataA/super_admin/assets/php/manajemen-akun.php?action=get_units');
        const data = await response.json();

        if (data.success && Array.isArray(data.units)) {
            selectElement.innerHTML = `<option value="">Pilih Unit</option>`;
            data.units.forEach(unit => {
                const option = document.createElement('option');
                option.value = unit.nama_unit;
                option.textContent = unit.nama_unit;
                selectElement.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Gagal memuat unit:', error);
    }
}

// Load accounts data
async function loadAccounts() {
    try {
        showLoading(true);
        
        const response = await fetch('/kawisataA/super_admin/assets/php/manajemen-akun.php?action=read', {
            credentials: 'include'
        });

        if (!response.ok) {
            if (response.status === 403) {
                window.location.href = '/login';
                return;
            }
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        if (!data.success || !Array.isArray(data.accounts)) {
            throw new Error('Invalid accounts data received');
        }

        allAccounts = data.accounts;
        renderTable();
        renderPagination();
    } catch (error) {
        console.error('Error loading accounts:', error);
        showError('Failed to load accounts: ' + error.message);
    } finally {
        showLoading(false);
    }
}

// Render accounts table
function renderTable() {
    if (!elements.tableBody) return;
    
    elements.tableBody.innerHTML = '';

    const filtered = filterAccounts();
    const paginated = paginateData(filtered);

    if (paginated.length === 0) {
        elements.tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-4">No data available</td>
            </tr>
        `;
        return;
    }

    paginated.forEach((account, index) => {
        const row = document.createElement('tr');
        const rowNumber = (currentPage - 1) * accountsPerPage + index + 1;

        const rawRole = account.role || '';

        const role = rawRole.trim().toLowerCase().replace(/\s+/g, '_');

        const roleTextMap = {
        super_admin: 'Super Admin',
        admin: 'Admin',
        pegawai: 'Pegawai'
        };

        const roleBadge = `
        <span class="badge-role badge-${role}">
            ${roleTextMap[role] || 'Tidak Dikenal'}
        </span>
        `;

        const status = (account.status_aktif === 'Aktif') ? 'Aktif' : 'Non-Aktif';
        const statusBadge = `
        <span class="badge-status badge-${status === 'Aktif' ? 'aktif' : 'non-aktif'}">
            ${status}
        </span>
        `;

        
        row.innerHTML = `
            <td>${rowNumber}</td>
            <td>${account.username || ''}</td>
            <td>${account.email || ''}</td>
            <td>${account.nipp || ''}</td>
            <td>${account.unit || ''}</td>
            <td>${roleBadge}</td>
            <td>${statusBadge}</td> <!-- Tambahan -->
            <td class="text-center">
            ${
                account.role === 'pegawai'
                ? `<i class="fas fa-lock me-1 text-secondary"></i>`
                : `
                <button class="btn border-0 p-0 me-2 text-warning edit-btn" data-id="${account.id}" title="Edit">
                    <i class="fas fa-edit fa-lg"></i>
                </button>
                <button class="btn border-0 p-0 text-danger delete-btn" data-id="${account.id}" title="Hapus">
                    <i class="fas fa-trash-alt fa-lg"></i>
                </button>
                `
            }
            </td>
        `;
        elements.tableBody.appendChild(row);
    });

    // Add event listeners to action buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => editAccount(btn.dataset.id));
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => confirmDelete(btn.dataset.id));
    });

    renderPagination(filtered.length, accountsPerPage, currentPage);

}

// nayalin toggle pw
function setupTogglePasswordButtons() {
  document.querySelectorAll('.toggle-password').forEach(button => {
    const newButton = button.cloneNode(true);
    button.replaceWith(newButton);

    newButton.addEventListener('click', function () {
      const targetId = this.dataset.target;
      const input = document.getElementById(targetId);
      const icon = this.querySelector('i');

      if (!input || !icon) return;

      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';

      icon.classList.remove('mdi-eye', 'mdi-eye-off');
      icon.classList.add(isPassword ? 'mdi-eye-off' : 'mdi-eye');
    });
  });
}

// Filter accounts based on search and filters
function filterAccounts() {
    const searchTerm = elements.searchFilter.value.toLowerCase();
    const unitFilter = elements.UnitFilter.value;
    const roleFilter = elements.roleFilter.value;
    
    return allAccounts.filter(account => {
        // Search filter (nama or nipp)
        const matchesSearch = 
            (account.nama && account.nama.toLowerCase().includes(searchTerm)) ||
            (account.username && account.username.toLowerCase().includes(searchTerm)) ||
            (account.nipp && account.nipp.toLowerCase().includes(searchTerm));
            (account.status_aktif && account.status_aktif.toLowerCase().includes(searchTerm)); // ← diperbaiki
        
        // Unit filter
        const matchesUnit = unitFilter === '' || account.unit === unitFilter;
        
        // Role filter
        const matchesRole = roleFilter === '' || account.role === roleFilter;
        
        return matchesSearch && matchesUnit && matchesRole;
    });
}

/// Format role for display
function formatRole(role) {
    const roles = {
        'super_admin': 'Super Admin',
        'admin': 'Admin',
        'pegawai': 'Pegawai'
    };
    return roles[role] || role;
}

// Pagination logic
function paginateData(data) {
    const start = (currentPage - 1) * accountsPerPage;
    const end = start + accountsPerPage;
    return data.slice(start, end);
}

// Render pagination controls
function renderPagination() {
  const container = elements.paginationControls;
  container.innerHTML = '';

  const filteredData = filterAccounts();
  const totalPages = Math.ceil(filteredData.length / accountsPerPage);

  if (totalPages <= 1) return;

  // Hitung range yang ditampilkan
  const startRow = (currentPage - 1) * accountsPerPage + 1;
  let endRow = currentPage * accountsPerPage;
  if (endRow > filteredData.length) endRow = filteredData.length;

  // Tombol Previous
  const prevBtn = document.createElement('button');
  prevBtn.innerHTML = '<i class="fas fa-chevron-left"></i>';
  prevBtn.className = 'nav-btn';
  prevBtn.disabled = currentPage === 1;
  prevBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      renderTable();
    }
  });
  container.appendChild(prevBtn);

  // Teks "Menampilkan ..."
  const infoSpan = document.createElement('span');
  infoSpan.className = 'page-info';
  infoSpan.textContent = `Menampilkan ${startRow} - ${endRow} dari ${filteredData.length} data`;
  container.appendChild(infoSpan);

  // Tombol Next
  const nextBtn = document.createElement('button');
  nextBtn.innerHTML = '<i class="fas fa-chevron-right"></i>';
  nextBtn.className = 'nav-btn';
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage++;
      renderTable();
    }
  });
  container.appendChild(nextBtn);
}

// Helper functions
function showLoading(show) {
    if (elements.loadingIndicator) {
        elements.loadingIndicator.classList.toggle('d-none', !show);
    }
}

function showError(message) {
    if (elements.errorAlert) {
        elements.errorAlert.textContent = message;
        elements.errorAlert.classList.remove('d-none');
        setTimeout(() => {
            if (elements.errorAlert) {
                elements.errorAlert.classList.add('d-none');
            }
        }, 5000);
    }
}

function showSuccess(message) {
    if (elements.successAlert) {
        elements.successAlert.textContent = message;
        elements.successAlert.classList.remove('d-none');
        setTimeout(() => {
            if (elements.successAlert) {
                elements.successAlert.classList.add('d-none');
            }
        }, 3000);
    }
}

// Debounce function for search input
function debounce(func, timeout = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => { func.apply(this, args); }, timeout);
    };
}

// Placeholder functions for edit/delete
async function editAccount(id) {
    try {
        const response = await fetch(`/kawisataA/super_admin/assets/php/manajemen-akun.php?action=get_account&id=${id}`);
        const data = await response.json();

        if (data.success && data.account) {
            const account = data.account;

            // Set modal title
            document.querySelector('#editAdminModal .modal-title').innerHTML = `
                <i class="fas fa-user-edit me-2"></i>Edit Akun
            `;

            // Set form mode and ID
            const form = document.getElementById('editAccountForm');
            form.dataset.mode = 'edit';
            form.dataset.id = id;

            // Fill form fields
            document.getElementById('usernameEdit').value = account.username || '';
            document.getElementById('nippEdit').value = account.nipp || '';
            document.getElementById('unit_idEdit').value = account.unit || '';
            document.getElementById('emailEdit').value = account.email || '';
            document.getElementById('phoneEdit').value = account.nohp || '';

            // Set role radio button
            const roleNormalized = (account.role || '')
                .trim()
                .toLowerCase()
                .replace(/\s+/g, '_');

            // Reset all radios first
            document.querySelectorAll('input[name="role"]').forEach(r => r.checked = false);

            // Set the correct radio
            if (roleNormalized === 'super_admin') {
                document.getElementById('roleSuperAdminEdit').checked = true;
            } else if (roleNormalized === 'admin') {
                document.getElementById('roleAdminEdit').checked = true;
            }

            // Set status switch
            const statusSwitchEdit = document.getElementById('statusSwitchEdit');
            const statusLabelEdit = document.querySelector('label[for="statusSwitchEdit"]');
            if (statusSwitchEdit) {
                statusSwitchEdit.checked = account.status_aktif === 'Aktif';
                statusLabelEdit.textContent = statusSwitchEdit.checked ? 'Aktif' : 'Non-Aktif';
            }

            // Show modal
            const modal = new bootstrap.Modal(document.getElementById('editAdminModal'));
            modal.show();
            modal._element.addEventListener('shown.bs.modal', () => {
                setupTogglePasswordButtons();
            });
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: data.error || 'Gagal mengambil data akun'
            });
        }
    } catch (error) {
        console.error('Error saat mengambil data akun:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Terjadi kesalahan saat mengambil data akun'
        });
    }
}

function confirmDelete(id) {
    Swal.fire({
        title: 'Yakin ingin menghapus akun ini?',
        text: "Aksi ini tidak dapat dibatalkan!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#aaa',
        confirmButtonText: 'Ya, hapus',
        cancelButtonText: 'Batal'
    }).then((result) => {
        if (result.isConfirmed) {
            fetch(`/kawisataA/super_admin/assets/php/manajemen-akun.php?action=delete`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ id })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Berhasil',
                        text: data.message || 'Akun berhasil dihapus'
                    });
                    loadAccounts();
                } else {
                    Swal.fire({
                        icon: 'error',
                        title: 'Gagal',
                        text: data.error || 'Gagal menghapus akun.'
                    });
                }
            })
            .catch(err => {
                console.error('Error delete:', err);
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Terjadi kesalahan saat menghapus akun.'
                });
            });
        }
    });
}

document.getElementById('addAccountForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    
    try {
        // Set loading state
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Memproses...';
        submitBtn.disabled = true;

        const formData = {
            username: document.getElementById('usernameRegis').value.trim(),
            nipp: document.getElementById('nippRegis').value.trim(),
            unit: document.getElementById('unit_idRegis').value.trim(),
            nohp: document.getElementById('phoneRegis').value.trim(),
            email: document.getElementById('emailRegis').value.trim(),
            password: document.getElementById('passwordRegis').value,
            role: document.querySelector('input[name="role"]:checked')?.value,
            status_aktif: document.getElementById('statusSwitchRegis').checked ? 'Aktif' : 'Non-Aktif'
        };

        // Validasi client-side (tanpa cek duplikat username)
        const requiredFields = ['username', 'nipp', 'unit', 'nohp', 'email', 'password', 'role'];
        const emptyFields = requiredFields.filter(field => !formData[field]);
        
        if (emptyFields.length > 0) {
            throw new Error(`Field berikut harus diisi: ${emptyFields.join(', ')}`);
        }

        if (!/^\d+$/.test(formData.nipp)) {
            throw new Error('NIPP harus berupa angka');
        }

        // Hanya cek duplikat untuk NIPP, nohp, dan email
        const isDuplicateNIPP = allAccounts.some(account => account.nipp === formData.nipp);
        const isDuplicatePhone = allAccounts.some(account => account.nohp === formData.nohp);
        const isDuplicateEmail = allAccounts.some(account => account.email === formData.email);

        if (isDuplicateNIPP) throw new Error('NIPP sudah terdaftar');
        if (isDuplicatePhone) throw new Error('Nomor HP sudah terdaftar');
        if (isDuplicateEmail) throw new Error('Email sudah terdaftar');

        const response = await fetch('/kawisataA/super_admin/assets/php/manajemen-akun.php?action=create_account', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || 'Gagal menyimpan data');
        }

        Swal.fire({
            icon: 'success',
            title: 'Berhasil',
            text: 'Akun berhasil ditambahkan',
            timer: 2000
        });

        e.target.reset();
        bootstrap.Modal.getInstance(document.getElementById('addAdminModal'))?.hide();
        await loadAccounts();

    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Gagal',
            text: error.message
        });
        console.error('Error:', error);
    } finally {
        submitBtn.innerHTML = originalBtnText;
        submitBtn.disabled = false;
    }
});

document.getElementById('editAccountForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    const id = form.dataset.id;

    try {
        // Set loading state
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Memproses...';
        submitBtn.disabled = true;

        const formData = {
            id: id,
            username: document.getElementById('usernameEdit').value.trim(),
            nipp: document.getElementById('nippEdit').value.trim(),
            unit: document.getElementById('unit_idEdit').value.trim(),
            nohp: document.getElementById('phoneEdit').value.trim(),
            email: document.getElementById('emailEdit').value.trim(),
            password: document.getElementById('passwordEdit').value,
            role: document.querySelector('input[name="role"]:checked')?.value,
            status_aktif: document.getElementById('statusSwitchEdit').checked ? 'Aktif' : 'Non-Aktif'
        };

        // Client-side validation
        const requiredFields = ['username', 'nipp', 'unit', 'nohp', 'email', 'role'];
        const emptyFields = requiredFields.filter(field => !formData[field]);
        
        if (emptyFields.length > 0) {
            throw new Error(`Field berikut harus diisi: ${emptyFields.join(', ')}`);
        }

        if (!/^\d+$/.test(formData.nipp)) {
            throw new Error('NIPP harus berupa angka');
        }

        if (!/^\d{10,15}$/.test(formData.nohp)) {
            throw new Error('Nomor HP harus 10-15 digit angka');
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            throw new Error('Format email tidak valid');
        }

        // Check for duplicates (excluding current account)
        const isDuplicateNIPP = allAccounts.some(account => 
            account.nipp === formData.nipp && account.id != id
        );
        const isDuplicatePhone = allAccounts.some(account => 
            account.nohp === formData.nohp && account.id != id
        );
        const isDuplicateEmail = allAccounts.some(account => 
            account.email === formData.email && account.id != id
        );

        if (isDuplicateNIPP) throw new Error('NIPP sudah terdaftar');
        if (isDuplicatePhone) throw new Error('Nomor HP sudah terdaftar');
        if (isDuplicateEmail) throw new Error('Email sudah terdaftar');

        const response = await fetch('/kawisataA/super_admin/assets/php/manajemen-akun.php?action=update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || 'Gagal memperbarui akun');
        }

        Swal.fire({
            icon: 'success',
            title: 'Berhasil',
            text: 'Data akun berhasil diperbarui',
            timer: 2000,
            showConfirmButton: false
        });

        // Close modal and refresh data
        bootstrap.Modal.getInstance(document.getElementById('editAdminModal'))?.hide();
        await loadAccounts();

    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Gagal',
            text: error.message
        });
        console.error('Update error:', error);
    } finally {
        // Reset button state
        submitBtn.innerHTML = originalBtnText;
        submitBtn.disabled = false;
    }
});