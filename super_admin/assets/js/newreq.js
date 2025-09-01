let currentStep = 1;
let isLimitReached = false;
const totalSteps = document.querySelectorAll('.step-content').length;

// Fungsi untuk menampilkan toast notification
function showToast(message, type = 'primary') {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  
  toastMessage.textContent = message;
  toast.className = `toast align-items-center text-black bg-${type} position-fixed bottom-0 end-0 m-3 show`;

  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2000);
}

// Fungsi menampilkan error massage modal notifikasi kena limit
function showErrorModal(message) {
  const modalBody = document.getElementById('errorModalBody');
  modalBody.textContent = message;

  const modalElement = document.getElementById('errorModal');
  const modalInstance = new bootstrap.Modal(modalElement);

  // Tambahkan listener untuk memastikan fokus pindah sebelum modal di-hide
  modalElement.addEventListener('hide.bs.modal', function () {
    // Blur dulu fokus aktif
    if (document.activeElement) {
      document.activeElement.blur();
    }
    // Alihkan fokus ke tombol lain
    const btnLanjut = document.getElementById('btnLanjut');
    if (btnLanjut) {
      btnLanjut.focus();
    } else {
      document.body.focus();
    }
  }, { once: true });

  modalInstance.show();
}

// Modifikasi fungsi cekLimitPermintaan
function cekLimitPermintaan() {
  fetch('../../assets/php/settings.php')
    .then(response => response.json())
    .then(data => {
      if (data.success && data.limitReached === true) {
        showErrorModal(data.message);
        isLimitReached = true;

        const btnLanjut = document.getElementById('btnLanjut');
        if (btnLanjut) {
          btnLanjut.disabled = true;
          btnLanjut.classList.add('btn-disabled');
        }

        const btnKirim = document.getElementById('btnKirim');
        if (btnKirim) {
          btnKirim.disabled = true;
          btnKirim.classList.add('btn-disabled');
        }
      } else if (!data.success) {
        console.warn("Cek limit gagal:", data.message);
      } else {
        console.log("Limit belum tercapai.");
        isLimitReached = false;
      }
    })
    .catch(error => {
      console.error('Error saat cek limit:', error);
      showErrorModal('Terjadi kesalahan saat memeriksa limit permintaan');
    });
}

// Update step indicator dan progress bar
function updateStepIndicator() {
  document.querySelectorAll('.step').forEach((step, index) => {
    const stepNumber = step.querySelector('.step-number');
    const stepTitle = step.querySelector('.step-title');

    if (index + 1 < currentStep) {
      stepNumber.className = 'step-number bg-success text-white';
      stepTitle.className = 'step-title small mt-1 fw-bold text-success';
    } else if (index + 1 === currentStep) {
      stepNumber.className = 'step-number bg-primary text-white';
      stepTitle.className = 'step-title small mt-1 fw-bold text-primary';
    } else {
      stepNumber.className = 'step-number bg-light text-secondary';
      stepTitle.className = 'step-title small mt-1 fw-light text-secondary';
    }
  });

  const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;
  document.querySelector('.progress-bar').style.width = `${progressPercentage}%`;


  document.getElementById('btnKembali').disabled = currentStep === 1;

  if (currentStep === totalSteps) {
    document.getElementById('btnLanjut').classList.add('d-none');
    document.getElementById('btnKirim').classList.remove('d-none');
    updateConfirmation();
  } else {
    document.getElementById('btnLanjut').classList.remove('d-none');
    document.getElementById('btnKirim').classList.add('d-none');
  }
}

// Navigasi ke step selanjutnya
function nextStep() {
  console.log("Current Step:", currentStep);
  
  if (currentStep < totalSteps && validateStep(currentStep)) {
    console.log("Validasi berhasil, pindah ke step", currentStep + 1);
    
    document.getElementById(`step${currentStep}`).classList.add('d-none');
    currentStep++;
    document.getElementById(`step${currentStep}`).classList.remove('d-none');
    updateStepIndicator();
    
    // Jika pindah ke step konfirmasi, update data
    if (currentStep === totalSteps) {
      updateConfirmation();
    }
  } else {
    console.log("Validasi gagal atau step terakhir");
  }
}

// Navigasi ke step sebelumnya
function prevStep() {
  if (currentStep > 1) {
    document.getElementById(`step${currentStep}`).classList.add('d-none');
    currentStep--;
    document.getElementById(`step${currentStep}`).classList.remove('d-none');
    updateStepIndicator();
  }
}

// Validasi setiap step dengan notifikasi yang lebih baik
function validateStep(step) {
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (step === 1) {
    const layananDipilih = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'].some(id => {
      const el = document.getElementById(id);
      return el && el.selectedIndex > 0;
    });

    if (!layananDipilih) {
      // Tambahkan class is-invalid ke semua select
      ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'].forEach(id => {
        const select = document.getElementById(id);
        if (select) {
          select.classList.add('is-invalid');
          // Tambahkan pesan error
          if (!select.nextElementSibling || !select.nextElementSibling.classList.contains('invalid-feedback')) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'invalid-feedback';
            errorDiv.textContent = 'Pilih minimal 1 kategori layanan';
            select.parentNode.insertBefore(errorDiv, select.nextSibling);
          }
        }
      });
      return false;
    }
    // Hapus class is-invalid jika validasi berhasil
    ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'].forEach(id => {
      const select = document.getElementById(id);
      if (select) {
        select.classList.remove('is-invalid');
        const errorDiv = select.nextElementSibling;
        if (errorDiv && errorDiv.classList.contains('invalid-feedback')) {
          errorDiv.remove();
        }
      }
    });
    return true;
  } else if (step === 2) {
    let isValid = true;
    const fields = [
      { id: 'merk', message: 'Informasi perangkat harus diisi' },
      { id: 'lokasi', message: 'Lokasi perangkat harus diisi' },
      { id: 'detail', message: 'Detail permintaan harus diisi' },
      { id: 'alasan', message: 'Alasan permintaan harus diisi' }
    ];

    fields.forEach(field => {
      const element = document.getElementById(field.id);
      if (element) {
        if (!element.value.trim()) {
          element.classList.add('is-invalid');
          // Tambahkan pesan error jika belum ada
          if (!element.nextElementSibling || !element.nextElementSibling.classList.contains('invalid-feedback')) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'invalid-feedback';
            errorDiv.textContent = field.message;
            element.parentNode.insertBefore(errorDiv, element.nextSibling);
          }
          isValid = false;
        } else {
          element.classList.remove('is-invalid');
          const errorDiv = element.nextElementSibling;
          if (errorDiv && errorDiv.classList.contains('invalid-feedback')) {
            errorDiv.remove();
          }
        }
      }
    });

    return isValid;
  }

  return true;

  // untuk upload file foto
  function updateFotoNote() {
    const hardware = document.getElementById('kategori_hardware').selectedIndex > 0;
    const teknis = document.getElementById('kategori_teknis').selectedIndex > 0;
    const note = document.getElementById('foto_bukti');

    if (hardware || teknis) {
      note.textContent = 'Foto wajib diunggah untuk kategori Hardware atau Teknis.';
    } else {
      note.textContent = 'Unggah foto jika ada bukti yang mendukung (opsional).';
    }
  }

  ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'].forEach(id => {
    const select = document.getElementById(id);
    if (select) {
      select.addEventListener('change', updateFotoNote);
    }
  });  
}

// batasi pilihan hanya 2
function handleKategoriSelection(selectedId) {
  const allKategori = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];

  allKategori.forEach(id => {
    const select = document.getElementById(id);
    if (select) {
      // Jika bukan yang dipilih, disable
      if (id !== selectedId && document.getElementById(selectedId).selectedIndex > 0) {
        select.disabled = true;
      } else if (id === selectedId && select.selectedIndex === 0) {
        // Jika pilihan dihapus (back to default), semua select aktif lagi
        allKategori.forEach(k => {
          const s = document.getElementById(k);
          if (s) s.disabled = false;
        });
      }
    }
  });
}

// Update konfirmasi data sebelum pengiriman
function updateConfirmation() {
  // Ambil semua layanan yang dipilih
  const jenis = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];
  let jenisLayananHTML = '';

  const kategori = [
    { id: 'kategori_network', label: 'Network' },
    { id: 'kategori_software', label: 'Software' },
    { id: 'kategori_hardware', label: 'Hardware' },
    { id: 'kategori_teknis', label: 'Teknis' }
  ];

  kategori.forEach(k => {
    const el = document.getElementById(k.id);
    if (el && el.selectedIndex > 0) {
      const text = el.options[el.selectedIndex].text;
      jenisLayananHTML += `<div><strong>${k.label}:</strong> ${text}</div>`;
    }
  });

  const merk = document.getElementById('merk').value;
  const lokasi = document.getElementById('lokasi').value;
  const detail = document.getElementById('detail').value;
  const alasan = document.getElementById('alasan').value;
  const foto_bukti = document.getElementById('foto_bukti').files[0];

  document.getElementById('konfirmasiJenis').innerHTML = jenisLayananHTML || '-';
  document.getElementById('konfirmasiPerangkat').textContent = merk || '-';
  document.getElementById('konfirmasiLokasi').textContent = lokasi || '-';
  document.getElementById('konfirmasiDetail').textContent = detail || '-';
  document.getElementById('konfirmasiAlasan').textContent = alasan || '-';

  // Preview gambar jika ada
  const previewImage = document.getElementById('previewImage');
  const modalImage = document.getElementById('modalImage');

  if (foto_bukti) {
    const reader = new FileReader();
    reader.onload = function (e) {
      previewImage.src = e.target.result;
      modalImage.src = e.target.result;

      previewImage.classList.remove('d-none');
    };
    reader.readAsDataURL(foto_bukti);
  } else {
    previewImage.src = '#';
    modalImage.src = '#';
    previewImage.classList.add('d-none');
  }
}


// Fungsi reset form (ini masukin)
function resetForm() {
  if (currentStep !== 1) {
    document.getElementById(`step${currentStep}`).classList.add('d-none');
    currentStep = 1;
    document.getElementById(`step${currentStep}`).classList.remove('d-none');
  }

  updateStepIndicator();

  const form = document.getElementById('formPermintaanIT');
  if (form) form.reset();

  document.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
  document.querySelectorAll('.invalid-feedback').forEach(el => el.remove());

  document.getElementById('konfirmasiJenis').textContent = '-';
  document.getElementById('konfirmasiPerangkat').textContent = '-';
  document.getElementById('konfirmasiLokasi').textContent = '-';
  document.getElementById('konfirmasiDetail').textContent = '-';
  document.getElementById('konfirmasiAlasan').textContent = '-';
  document.getElementById('foto_bukti').value = '';
  document.getElementById('fotoNote').textContent = 'Unggah foto jika ada bukti yang mendukung (opsional).';


  // Reset preview foto
  const preview = document.getElementById('previewImage');
  preview.src = '';
  preview.style.display = 'none';

  // Reset note upload foto
  document.getElementById('fotoNote').textContent = 'Unggah foto jika ada bukti yang mendukung (opsional).';

  // Aktifkan kembali semua select kategori
  ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'].forEach(id => {
    const select = document.getElementById(id);
    if (select) select.disabled = false;
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
  showToast('Permintaan telah direset.', 'success');
}

// limit 2 kategori
function countSelectedKategori() {
  const kategoriIDs = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];
  return kategoriIDs.reduce((count, id) => {
    const el = document.getElementById(id);
    return (el && el.selectedIndex > 0) ? count + 1 : count;
  }, 0);
}

function enforceKategoriLimit(activeId) {
  const kategoriIDs = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];
  const selectedCount = countSelectedKategori();

  kategoriIDs.forEach(id => {
    const el = document.getElementById(id);
    if (el && id !== activeId) {
      // disable select yang belum dipilih jika sudah 2 kategori terisi
      el.disabled = selectedCount >= 2 && el.selectedIndex === 0;
    }
  });
}

function handleKategoriSelection(changedId) {
  enforceKategoriLimit(changedId);
}


// Event saat DOM selesai dimuat (ini lu liat dulu sama apa engga, kalo beda samain aja kli)
document.addEventListener('DOMContentLoaded', function () {
  cekLimitPermintaan();

  ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'].forEach(id => {
    const select = document.getElementById(id);
    if (select) {
      select.addEventListener('change', function () {
        handleKategoriSelection(id);
      });
    }
  });

  document.getElementById('btnLanjut').addEventListener('click', nextStep);
  document.getElementById('btnKembali').addEventListener('click', prevStep);

  if (currentStep === totalSteps) {
    updateConfirmation();
  }

  // Button reset (ini yg dimasukin nnti)
  let resetModalInstance;

  document.getElementById('btnReset').addEventListener('click', function () {
    if (isFormStarted()) {
      const modal = new bootstrap.Modal(document.getElementById('resetConfirmModal'));
      modal.show();
    } else {
      showToast('Silakan isi permintaan terlebih dahulu sebelum di-reset.', 'warning');
    }
  });

  document.getElementById('confirmResetBtn').addEventListener('click', function () {
    const modalElement = document.getElementById('resetConfirmModal');
    const modalInstance = bootstrap.Modal.getInstance(modalElement);

    // Blur elemen di dalam modal
    if (document.activeElement && modalElement.contains(document.activeElement)) {
      document.activeElement.blur();
    }

    // sembunyikan modal
    if (modalInstance) modalInstance.hide();

    setTimeout(() => {
      resetForm(); // Reset setelah modal tertutup
    }, 300);

    
    // Alihkan fokus ke tombol reset
    const resetButton = document.getElementById('btnReset');
    if (resetButton) {
      resetButton.focus();
    } else {
      document.body.focus();
    }
  });

  // ini untuk foto (masukin juga)
  document.getElementById('foto_bukti').addEventListener('change', function (e) {
    const file = e.target.files[0];
    const preview = document.getElementById('previewImage');

    if (file && preview) {
      preview.src = URL.createObjectURL(file);
      preview.style.display = 'block';
    }
  });

  // cegah reset jika form kosong
  function isFormStarted() {
    const kategoriIDs = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];
    const inputIDs = ['merk', 'lokasi', 'detail', 'alasan'];
    const foto_bukti = document.getElementById('foto_bukti');

    const kategoriDiisi = kategoriIDs.some(id => {
      const el = document.getElementById(id);
      return el && el.selectedIndex > 0;
    });

    const inputDiisi = inputIDs.some(id => {
      const el = document.getElementById(id);
      return el && el.value.trim() !== '';
    });

    const fotoDiisi = foto_bukti && foto_bukti.files.length > 0;

    return kategoriDiisi || inputDiisi || fotoDiisi;
  }

  // Modifikasi form submission
  document.getElementById('formPermintaanIT').addEventListener('submit', function (e) {
    e.preventDefault();

    if (isLimitReached) {
      showErrorModal("Anda sudah mencapai limit permintaan hari ini. Silakan coba lagi besok.");
      return;
    }

    const formData = new FormData(this);
    const jenis = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];

    jenis.forEach(id => {
      const selectElement = document.getElementById(id);
      if (selectElement && selectElement.selectedIndex > 0) {
        const layananText = selectElement.options[selectElement.selectedIndex].text;
        formData.set(id, layananText);
      }
    });

    fetch(this.action, {
      method: 'POST',
      body: formData
    })
      .then(response => {
        if (!response.ok) throw new Error('Network error');
        return response.json();
      })
      .then(data => {
        showToast('Permintaan berhasil dikirim!', 'success');
        console.log(data);
        setTimeout(() => {
          window.location.href = '/kawisataA/user/pages/history/history.html';
        }, 2000);
      })
      .catch(error => {
        showErrorModal('Terjadi kesalahan saat mengirim data.');
        console.error(error);
      });
  });

  updateStepIndicator();
});

// limit disable
  const MAX_PERMINTAAN_PER_HARI = 2;

  // Ambil jumlah permintaan dari localStorage
  function getTodayPermintaanCount() {
    const today = new Date().toLocaleDateString();
    const saved = JSON.parse(localStorage.getItem('permintaanUser')) || {};
    return saved[today] || 0;
  }

  function incrementPermintaanCount() {
    const today = new Date().toLocaleDateString();
    const saved = JSON.parse(localStorage.getItem('permintaanUser')) || {};
    saved[today] = (saved[today] || 0) + 1;
    localStorage.setItem('permintaanUser', JSON.stringify(saved));
  }

  function disableForm() {
    document.querySelectorAll('#formPermintaan input, #formPermintaan textarea, #formPermintaan button')
      .forEach(el => el.disabled = true);
    document.getElementById('limitMsg').textContent = "⚠️ Anda sudah melebihi batas maksimal 2 permintaan hari ini.";
  }

  document.addEventListener('DOMContentLoaded', function () {
    const count = getTodayPermintaanCount();
    if (count >= MAX_PERMINTAAN_PER_HARI) {
      disableForm();
    }

    document.getElementById('formPermintaan').addEventListener('submit', function (e) {
      e.preventDefault();
      const countNow = getTodayPermintaanCount();
      if (countNow >= MAX_PERMINTAAN_PER_HARI) {
        disableForm();
        return;
      }

      // Simulasi kirim permintaan
      alert("Permintaan berhasil dikirim!");

      // Tambah ke counter
      incrementPermintaanCount();

      // Cek lagi, kalau sudah melewati limit, disable
      if (getTodayPermintaanCount() >= MAX_PERMINTAAN_PER_HARI) {
        disableForm();
      }

      // Reset form
      this.reset();
    });
  });

