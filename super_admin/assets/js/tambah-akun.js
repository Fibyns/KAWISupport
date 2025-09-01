window.onload = function () {
  // Dummy Master Data Pegawai
  const pegawaiData = [
    { nip: "19870101", name: "Salma", email: "salma11@gmail.com", username: "salma03", phone: "081234567890" },
    { nip: "19870102", name: "Fiby", email: "fiby20@gmail.com", username: "fibynaya05", phone: "081298765432" },
    { nip: "19870103", name: "Irham", email: "irham12@gmail.com", username: "irham00", phone: "085612345678" },
    { nip: "19870104", name: "Koko", email: "kiki99@gmail.com", username: "kiki11", phone: "081312345678" }
  ];

  let akunData = [];

  // DOM Elements
  const adminTableBody = document.getElementById('adminTableBody');
  const pegawaiSelect = document.getElementById('pegawaiSelect');
  const modal = document.getElementById('addAccountModal');
  const openModalBtn = document.getElementById('openModalBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const togglePasswordBtn = document.getElementById('togglePassword');
  const toggleConfirmPasswordBtn = document.getElementById('toggleConfirmPassword');
  const addAccountForm = document.getElementById('addAccountForm');
  const successPopup = document.getElementById('successPopup');
  const deleteModal = document.getElementById('deleteModal');
  const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
  const accountStatusCheckbox = document.getElementById('accountStatus');
  const statusLabel = document.getElementById('statusLabel');
  

  const fullNameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('email');
  const usernameInput = document.getElementById('username');
  const phoneInput = document.getElementById('phone');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirmPassword');

  let currentEditingId = null;

  function populatePegawaiSelect() {
    pegawaiData.forEach(p => {
      const option = document.createElement('option');
      option.value = p.nip;
      option.textContent = `${p.name} (${p.email})`;
      pegawaiSelect.appendChild(option);
    });
  }

  function resetForm() {
    addAccountForm.reset();
    pegawaiSelect.value = '';
    statusLabel.textContent = 'Aktifkan akun ini';
    currentEditingId = null;
  }

  function updateStatusLabel() {
    statusLabel.textContent = accountStatusCheckbox.checked ? 'Nonaktifkan akun ini' : 'Aktifkan akun ini';
  }

  function showSuccessPopup() {
    successPopup.classList.add('show');
    setTimeout(() => successPopup.classList.remove('show'), 3000);
  }

  function renderAkunTable() {
    adminTableBody.innerHTML = '';
    akunData.forEach((akun, index) => {
      const row = document.createElement('tr');
      const badgeClass = akun.status === 'Aktif' ? 'badge-success' : 'badge-warning';
      const toggleIcon = akun.status === 'Aktif' ? 'fa-ban' : 'fa-check';
      const toggleTitle = akun.status === 'Aktif' ? 'Nonaktifkan Akun' : 'Aktifkan Akun';

      row.innerHTML = `
        <td>${akun.name}</td>
        <td>${akun.email}</td>
        <td>${akun.username}</td>
        <td><span class="badge badge-admin">${akun.role}</span></td>
        <td><span class="badge ${badgeClass}">${akun.status}</span></td>
        <td class="actions">
            <div class="action-btn edit" title="Edit Akun" data-id="${index}">
                <i class="fas fa-edit"></i>
            </div>
            <div class="action-btn toggle" title="${toggleTitle}" data-id="${index}">
                <i class="fas ${toggleIcon}"></i>
            </div>
            <div class="action-btn delete" title="Hapus Akun" data-id="${index}">
                <i class="fas fa-trash"></i>
            </div>
        </td>
      `;
      adminTableBody.appendChild(row);
    });

    addTableListeners();
  }

  function addTableListeners() {
    document.querySelectorAll('.action-btn.edit').forEach(btn => {
      btn.onclick = () => {
        const idx = btn.getAttribute('data-id');
        const akun = akunData[idx];
        currentEditingId = idx;

        fullNameInput.value = akun.name;
        emailInput.value = akun.email;
        usernameInput.value = akun.username;
        phoneInput.value = akun.phone;
        accountStatusCheckbox.checked = akun.status === 'Aktif';
        updateStatusLabel();

        modal.style.display = 'block';
        document.querySelector('.modal-header h2').innerHTML = '<i class="fas fa-edit"></i> Edit Akun';
        document.querySelector('.btn-primary').textContent = 'Simpan Perubahan';
      };
    });

    document.querySelectorAll('.action-btn.toggle').forEach(btn => {
      btn.onclick = () => {
        const idx = btn.getAttribute('data-id');
        akunData[idx].status = akunData[idx].status === 'Aktif' ? 'Nonaktif' : 'Aktif';
        renderAkunTable();
      };
    });

    document.querySelectorAll('.action-btn.delete').forEach(btn => {
      btn.onclick = () => {
        const idx = btn.getAttribute('data-id');
        currentEditingId = idx;
        deleteModal.style.display = 'block';
      };
    });
  }

  // Event Listeners
  openModalBtn.onclick = () => {
    resetForm();
    modal.style.display = 'block';
    document.querySelector('.modal-header h2').innerHTML = '<i class="fas fa-user-plus"></i> Tambah Akun Baru';
    document.querySelector('.btn-primary').textContent = 'Buat Akun';
  };

  closeModalBtn.onclick = () => modal.style.display = 'none';
  cancelBtn.onclick = () => modal.style.display = 'none';
  window.onclick = e => {
    if (e.target === modal) modal.style.display = 'none';
    if (e.target === deleteModal) deleteModal.style.display = 'none';
  };

  togglePasswordBtn.onclick = () => toggleVisibility(passwordInput, togglePasswordBtn);
  toggleConfirmPasswordBtn.onclick = () => toggleVisibility(confirmPasswordInput, toggleConfirmPasswordBtn);
  accountStatusCheckbox.onchange = updateStatusLabel;

  pegawaiSelect.onchange = function () {
    const selected = pegawaiData.find(p => p.nip === this.value);
    if (selected) {
      fullNameInput.value = selected.name;
      emailInput.value = selected.email;
      usernameInput.value = selected.username;
      phoneInput.value = selected.phone;
    } else {
      fullNameInput.value = '';
      emailInput.value = '';
      usernameInput.value = '';
      phoneInput.value = '';
    }
  };

  addAccountForm.onsubmit = function (e) {
    e.preventDefault();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (password !== confirmPassword) {
      alert('Password dan konfirmasi tidak sama!');
      return;
    }

    const akun = {
      name: fullNameInput.value,
      email: emailInput.value,
      username: usernameInput.value,
      phone: phoneInput.value,
      role: "User",
      status: accountStatusCheckbox.checked ? "Aktif" : "Nonaktif"
    };

    if (currentEditingId !== null) {
      akunData[currentEditingId] = akun;
      currentEditingId = null;
    } else {
      akunData.push(akun);
    }

    renderAkunTable();
    showSuccessPopup();
    modal.style.display = 'none';
  };

  cancelDeleteBtn.onclick = () => {
    deleteModal.style.display = 'none';
    currentEditingId = null;
  };

  confirmDeleteBtn.onclick = () => {
    if (currentEditingId !== null) {
      akunData.splice(currentEditingId, 1);
      renderAkunTable();
      deleteModal.style.display = 'none';
      currentEditingId = null;
    }
  };

  function toggleVisibility(input, icon) {
    if (input.type === 'password') {
      input.type = 'text';
      icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
      input.type = 'password';
      icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
  }

  // Init
  populatePegawaiSelect();
  renderAkunTable();
};
