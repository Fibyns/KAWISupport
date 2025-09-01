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

        const kategoriIDs = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];
        kategoriIDs.forEach(id => {
          const el = document.getElementById(id);
          if (el) {
            el.disabled = true;
            el.classList.add('opacity-50'); // efek visual
          }
        });

      } else if (!data.success) {
        console.warn("Cek limit gagal:", data.message);
      } else {
        console.log("Limit belum tercapai.");
        isLimitReached = false;

        // Enable semua select jika sebelumnya disable
        const kategoriIDs = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];
        kategoriIDs.forEach(id => {
          const el = document.getElementById(id);
          if (el) {
            el.disabled = false;
            el.classList.remove('opacity-50');
          }
        });
        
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

// Update konfirmasi data sebelum pengiriman
function updateConfirmation() {
  // Ambil elemen konfirmasi
  const konfirmasiJenis = document.getElementById('konfirmasiJenis');
  const konfirmasiPerangkat = document.getElementById('konfirmasiPerangkat');
  const konfirmasiLokasi = document.getElementById('konfirmasiLokasi');
  const konfirmasiDetail = document.getElementById('konfirmasiDetail');

  const previewImage = document.getElementById('previewImage');
  const modalImage = document.getElementById('modalImage');
  const fotoInput = document.getElementById('foto_bukti');
  const fotoSection = document.getElementById('fotoBuktiSection');

  // Ambil isi input
  const perangkat = document.getElementById('merk')?.value || '-';
  const lokasi = document.getElementById('lokasi')?.value || '-';
  const detail = document.getElementById('detail')?.value || '-';

  // Set text konfirmasi
  konfirmasiPerangkat.textContent = perangkat;
  konfirmasiLokasi.textContent = lokasi;
  konfirmasiDetail.textContent = detail;

  // Ambil data select kategori
  const kategori = [
    { id: 'kategori_network', label: 'Network' },
    { id: 'kategori_software', label: 'Software' },
    { id: 'kategori_hardware', label: 'Hardware' },
    { id: 'kategori_teknis', label: 'Teknis' }
  ];

  let jenisLayananHTML = '';

  kategori.forEach(k => {
    const el = document.getElementById(k.id);
    if (el) {
      const selectedValues = Array.from(el.selectedOptions)
        .filter(opt => !opt.disabled)
        .map(opt => opt.text.trim());
      if (selectedValues.length > 0) {
        jenisLayananHTML += `<div><strong>${k.label}:</strong> ${selectedValues.join(', ')}</div>`;
      }
    }
  });

  konfirmasiJenis.innerHTML = jenisLayananHTML || '-';

  // Preview gambar jika ada
if (fotoInput?.files?.length > 0) {
  const reader = new FileReader();
  reader.onload = function (e) {
    previewImage.src = e.target.result;
    modalImage.src = e.target.result;

    previewImage.style.display = 'block'; // ✅ WAJIB
    fotoSection.style.display = 'block';  // ✅ WAJIB
  };
  reader.readAsDataURL(fotoInput.files[0]);
} else {
  previewImage.src = '#';
  modalImage.src = '#';
  previewImage.style.display = 'none';
  fotoSection.style.display = 'none';
}
}

// Fungsi reset form (versi lengkap + support Select2) (DIUBAH)
function resetForm() {
  // Kembali ke step awal jika sedang di step lain
  if (currentStep !== 1) {
    document.getElementById(`step${currentStep}`).classList.add('d-none');
    currentStep = 1;
    document.getElementById(`step${currentStep}`).classList.remove('d-none');
  }

  updateStepIndicator();

  // Reset elemen form biasa
  const form = document.getElementById('formPermintaanIT');
  if (form) form.reset();

  // Hapus validasi error
  document.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
  document.querySelectorAll('.invalid-feedback').forEach(el => el.remove());

  // Reset konfirmasi
  document.getElementById('konfirmasiJenis').textContent = '-';
  document.getElementById('konfirmasiPerangkat').textContent = '-';
  document.getElementById('konfirmasiLokasi').textContent = '-';
  document.getElementById('konfirmasiDetail').textContent = '-';

  // Reset preview foto
  const preview = document.getElementById('previewImage');
  if (preview) {
    preview.src = '';
    preview.style.display = 'none';
  }

  // Reset input file dan catatan foto
  const fotoInput = document.getElementById('foto_bukti');
  const fotoNote = document.getElementById('fotoNote');
  if (fotoInput) fotoInput.value = '';
  if (fotoNote) fotoNote.textContent = 'Unggah foto jika ada bukti yang mendukung (opsional).';

  // Reset dan aktifkan semua select2 kategori
  ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'].forEach(id => {
    const el = $('#' + id);
    if (el.length) {
      el.val(null).trigger('change');
      el.prop('disabled', false);
    }
  });

  // Scroll ke atas halaman
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Tampilkan notifikasi
  showToast('Permintaan telah direset.', 'success');
}

function enforceKategoriLimit(activeId) {
  const kategoriIDs = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];

  kategoriIDs.forEach(id => {
    const el = document.getElementById(id);
    if (el && id !== activeId) {
      // disable select yang belum dipilih jika sudah 2 kategori terisi
      el.disabled = selectedCount >= 2 && el.selectedIndex === 0;
    }
  });
}

// Event saat DOM selesai dimuat (ini lu liat dulu sama apa engga, kalo beda samain aja kli)
document.addEventListener('DOMContentLoaded', function() {
  cekLimitPermintaan();
  setupStepNavigation();
  setupCategorySelection();
  initializeSelect2();
  setupCharacterLimit();
  setupImageUpload();
  setupFormSubmission();
  updateStepIndicator();
  
  if (currentStep === totalSteps) {
    updateConfirmation();
  }
});

// ==================== STEP NAVIGATION ====================
function setupStepNavigation() {
  document.getElementById('btnLanjut').addEventListener('click', nextStep);
  document.getElementById('btnKembali').addEventListener('click', prevStep);
}

// ==================== CATEGORY SELECTION ====================
function setupCategorySelection() {
  ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'].forEach(id => {
    const select = document.getElementById(id);
  });
}

// ==================== SELECT2 INITIALIZATION ====================
function initializeSelect2() {
  const kategoriList = [
    { id: '#kategori_teknis', placeholder: "Pilih atau tulis layanan teknis" },
    { id: '#kategori_network', placeholder: "Pilih atau tulis layanan jaringan" },
    { id: '#kategori_software', placeholder: "Pilih atau tulis layanan software" },
    { id: '#kategori_hardware', placeholder: "Pilih atau tulis layanan hardware" }
  ];

  kategoriList.forEach(item => {
    $(item.id).select2({
      tags: true,
      placeholder: item.placeholder,
      allowClear: true,
      width: 'resolve',
      dropdownAutoWidth: true
    }).next('.select2-container').addClass('select2-custom');
  });
}

// ==================== CHARACTER LIMIT HANDLING ====================
function setupCharacterLimit() {
  const detailInput = document.getElementById("detail");
  const charWarning = document.getElementById("detailWarning");
  const charCountDisplay = document.getElementById("charCount");
  const maxChars = 300;

  if (!detailInput || !charWarning || !charCountDisplay) {
    console.error("Elemen tidak ditemukan!");
    return;
  }

  detailInput.addEventListener("input", function() {
    let text = detailInput.value;
    let length = text.length;

    if (length > maxChars) {
      detailInput.value = text.substring(0, maxChars);
      charWarning.textContent = `Maksimal ${maxChars} karakter saja.`;
      length = maxChars;
    } else {
      charWarning.textContent = "";
    }

    charCountDisplay.textContent = `${length} / ${maxChars} karakter`;
  });
}

// ==================== IMAGE UPLOAD HANDLING ====================
function setupImageUpload() {
  const fotoInput = document.getElementById('foto_bukti');
  const fotoSection = document.getElementById('fotoBuktiSection');
  const previewImage = document.getElementById('previewImage');
  const modalImage = document.getElementById('modalImage');

  // Hide section initially
  fotoSection.style.display = 'none';

  fotoInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    
    if (file) {
      const reader = new FileReader();
      reader.onload = function(e) {
        previewImage.src = e.target.result;
        modalImage.src = e.target.result;
        previewImage.style.display = 'block';
        fotoSection.style.display = 'block';
      };
      reader.readAsDataURL(file);
    } else {
      previewImage.src = '#';
      modalImage.src = '#';
      previewImage.style.display = 'none';
      fotoSection.style.display = 'none';
    }
  });
}

// ==================== FORM SUBMISSION ====================
function setupFormSubmission() {
  document.getElementById('formPermintaanIT').addEventListener('submit', function(e) {
    e.preventDefault();

    if (isLimitReached) {
      showErrorModal("Anda sudah mencapai limit permintaan hari ini. Silakan coba lagi besok.");
      return;
    }

    const formData = new FormData(this);
    const jenis = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];

    jenis.forEach(id => {
      const selectElement = document.getElementById(id);
      if (selectElement) {
        const selectedTexts = Array.from(selectElement.selectedOptions)
          .map(opt => opt.text.trim())
          .filter(text => text !== '');

        // Ubah array jadi string (misal: "WiFi, Router")
        const layananTextGabungan = selectedTexts.join(', ');
        formData.set(id, layananTextGabungan);
      }
    });

    fetch(this.action, {
      method: 'POST',
      body: formData
    })
    .then(response => {
      if (!response.ok) throw new Error('Network error');
      return response.text();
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
}