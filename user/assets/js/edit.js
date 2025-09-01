// Global variables
let currentStep = 1;
const totalSteps = 3; // Total steps in the form
let requestId = null;
let existingPhotoName = ''; // To store existing photo filename

// ==================== Toast and Modal Functions ====================
function showToast(message, type = 'primary') {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  
  toastMessage.textContent = message;
  toast.className = `toast align-items-center text-white bg-${type} position-fixed bottom-0 end-0 m-3 show`;
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 5000);
}

function showErrorModal(message) {
  const modalBody = document.getElementById('errorModalBody');
  modalBody.textContent = message;
  
  const modal = new bootstrap.Modal(document.getElementById('errorModal'));
  modal.show();
}

function showConfirmationModal(message, callback) {
    const modal = document.getElementById('confirmationModal');
    const modalBody = document.getElementById('confirmationModalBody');
    const confirmBtn = document.getElementById('confirmActionBtn');
    
    modalBody.textContent = message;
    
    // Remove previous event listener to avoid duplication
    confirmBtn.replaceWith(confirmBtn.cloneNode(true));
    document.getElementById('confirmActionBtn').addEventListener('click', function() {
        bootstrap.Modal.getInstance(modal).hide();
        callback();
    });
    
    new bootstrap.Modal(modal).show();
}

// ==================== Form Handling Functions ====================
function loadRequestData() {
  const urlParams = new URLSearchParams(window.location.search);
  requestId = urlParams.get('id');

  return fetch(`../../assets/php/get_edit.php?id=${requestId}`)
    .then(response => {
      if (!response.ok) throw new Error('Network response was not ok');
      return response.json();
    })
    .then(data => {
      if (!data.success) throw new Error(data.message || 'Failed to load data');
      if (!data.request) throw new Error('Invalid data structure: request object missing');
      return data.request;
    })
    .catch(error => {
      console.error('Error loading request:', error);
      showErrorModal('Gagal memuat data: ' + error.message);
      throw error;
    });
}

function parseSafeArray(input) {
  try {
    const parsed = JSON.parse(input);
    return Array.isArray(parsed) ? parsed : [input];
  } catch {
    return input.includes(',') ? input.split(',').map(x => x.trim()) : [input];
  }
}

function populateForm(requestData) {
    const kategoriElements = {
        network: document.getElementById('kategori_network'),
        software: document.getElementById('kategori_software'),
        hardware: document.getElementById('kategori_hardware'),
        teknis: document.getElementById('kategori_teknis')
    };

    Object.keys(kategoriElements).forEach(category => {
        const selectElement = kategoriElements[category];
        const fieldValue = requestData[`kategori_${category}`];

        if (fieldValue && fieldValue !== '-') {
            const valueArray = fieldValue.split(',').map(item => item.trim());

            valueArray.forEach(val => {
                const newOption = new Option(val, val, true, true);
                selectElement.appendChild(newOption);
            });

            $('#' + selectElement.id).val(valueArray).trigger('change');
        } else {
            selectElement.value = '-';
        }

        selectElement.disabled = false;
    });

    // Fill other fields as usual
    document.getElementById('merk').value = requestData.merk || '';
    document.getElementById('lokasi').value = requestData.lokasi || '';
    document.getElementById('detail').value = requestData.detail || '';
    document.getElementById('requestId').value = requestData.id;

    document.getElementById('btnKirim')?.classList.add('d-none');
    document.getElementById('btnSimpanPerubahan')?.classList.add('d-none');
}

// Validasi setiap step dengan notifikasi Bootstrap
function validateStep(step) {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (step === 1) {
        const kategoriIds = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];
        let isValid = true;

        // Count selected categories
        const selectedCategories = kategoriIds.filter(id => {
            const select = document.getElementById(id);
            return select && $(select).val() && $(select).val().length > 0;
        });
        const selectedCount = selectedCategories.length;

        // Add/remove error classes for Select2
        kategoriIds.forEach(id => {
            const select = document.getElementById(id);
            if (!select) return;

            const select2Container = select.nextElementSibling;
            if (select2Container && select2Container.classList.contains('select2')) {
                if (selectedCount === 0) {
                    select2Container.classList.add('is-invalid');
                    isValid = false;
                    
                    // Add error message if not exists
                    if (!select2Container.nextElementSibling || !select2Container.nextElementSibling.classList.contains('invalid-feedback')) {
                        const errorDiv = document.createElement('div');
                        errorDiv.className = 'invalid-feedback';
                        errorDiv.textContent = 'Pilih minimal 1 kategori layanan';
                        select2Container.parentNode.insertBefore(errorDiv, select2Container.nextSibling);
                    }
                } else {
                    select2Container.classList.remove('is-invalid');
                    const errorDiv = select2Container.nextElementSibling;
                    if (errorDiv && errorDiv.classList.contains('invalid-feedback')) {
                        errorDiv.remove();
                    }
                }
            }
        });

        return isValid;
    }

  return true;
}

// ==================== Photo Handling Functions ====================
function handleExistingPhoto(foto_bukti) {
  existingPhotoName = foto_bukti;
  document.getElementById('existing_foto').value = foto_bukti;
  
  const baseUrl = '../../assets/images/foto_bukti/';
  const fotoUrl = `${baseUrl}${encodeURIComponent(foto_bukti)}?t=${Date.now()}`;

  const img = new Image();
  img.onload = function() {
    document.getElementById('photoError').classList.add('d-none');
    document.getElementById('konfirmasiFoto').src = fotoUrl;
    document.getElementById('konfirmasiFoto').style.display = 'block';
    document.getElementById('modalImage').src = fotoUrl;
    document.getElementById('noPhotoMessage').style.display = 'none'; // <--- Tambah di sini
  };
  
  img.onerror = function() {
    console.error('Foto tidak ditemukan:', fotoUrl);
    showPhotoError('Foto tidak dapat dimuat tetapi tersimpan di sistem');
    document.getElementById('konfirmasiFoto').style.display = 'none';
    document.getElementById('noPhotoMessage').style.display = 'block'; // <--- Tambah di sini
  };
  
  img.src = fotoUrl;
}

function initPhotoUpload() {
  const fotoInput = document.getElementById('foto_bukti');
  const konfirmasiFoto = document.getElementById('konfirmasiFoto');
  const modalImage = document.getElementById('modalImage');

  if (!fotoInput || !konfirmasiFoto || !modalImage) return;

  fotoInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) {
      updatePhotoDisplay();
      return;
    }

    // Validate file
    if (!file.type.match('image.*')) {
      showPhotoError('Hanya file gambar yang diperbolehkan');
      fotoInput.value = '';
      updatePhotoDisplay();
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showPhotoError('Ukuran file maksimal 2MB');
      fotoInput.value = '';
      updatePhotoDisplay();
      return;
    }

    // Show new photo preview
    const reader = new FileReader();
    reader.onload = function(e) {
      konfirmasiFoto.src = e.target.result;
      konfirmasiFoto.style.display = 'block';
      modalImage.src = e.target.result;
      
      document.getElementById('photoError').classList.add('d-none');
      document.getElementById('noPhotoMessage').style.display = 'none'; // <<< tambahkan ini

      // Clear existing photo reference if new photo is uploaded
      document.getElementById('existing_foto').value = '';
      existingPhotoName = '';
    };
    reader.readAsDataURL(file);
  });
}

function updatePhotoDisplay() {
  const fotoInput = document.getElementById('foto_bukti');
  const existingFotoInput = document.getElementById('existing_foto');
  const hasNewPhoto = fotoInput?.files.length > 0;
  const hasExistingPhoto = existingFotoInput?.value !== '';

  if (hasNewPhoto) {
    // Case 1: New photo uploaded
    document.getElementById('konfirmasiFoto').style.display = 'block';
    document.getElementById('photoError').classList.add('d-none');
    document.getElementById('noPhotoMessage').style.display = 'none';
  } else if (hasExistingPhoto) {
    // Case 2: Existing photo
    handleExistingPhoto(existingFotoInput.value);
    document.getElementById('noPhotoMessage').style.display = 'none';
  } else {
    // Case 3: No photo at all
    document.getElementById('konfirmasiFoto').style.display = 'none';
    document.getElementById('modalImage').src = '';
    document.getElementById('photoError').classList.add('d-none');
    document.getElementById('noPhotoMessage').style.display = 'block';
  }
}

function showPhotoError(message) {
  const errorElement = document.getElementById('photoError');
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.classList.remove('d-none');
    document.getElementById('konfirmasiFoto').style.display = 'none';
    document.getElementById('noPhotoMessage').style.display = 'none';
  }
}

// ==================== Step Navigation Functions ====================
function updateStepIndicator() {
    const steps = document.querySelectorAll('.step');
    if (!steps.length) return;

    steps.forEach((step, index) => {
        const stepNumber = step.querySelector('.step-number');
        const stepTitle = step.querySelector('.step-title');

        if (stepNumber && stepTitle) {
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
        }
    });

    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
        const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;
        progressBar.style.width = `${progressPercentage}%`;
    }

    const btnLanjut = document.getElementById('btnLanjut');
    const btnKirim = document.getElementById('btnKirim');
    const btnSimpan = document.getElementById('btnSimpanPerubahan');
    const btnKembali = document.getElementById('btnKembali');
    const btnBatal = document.getElementById('btnBatal');

    if (currentStep === 1) {
        if (btnBatal) btnBatal.classList.remove('d-none');
        if (btnKembali) btnKembali.classList.add('d-none');
    } else {
        if (btnBatal) btnBatal.classList.add('d-none');
        if (btnKembali) {
            btnKembali.classList.remove('d-none');
            btnKembali.textContent = 'Kembali';
        }
    }

    if (currentStep === totalSteps) {
        if (btnLanjut) btnLanjut.classList.add('d-none');
        if (btnKirim) btnKirim.classList.add('d-none');
        if (btnSimpan) btnSimpan.classList.remove('d-none');
        updateConfirmation();
    } else {
        if (btnLanjut) btnLanjut.classList.remove('d-none');
        if (btnKirim) btnKirim.classList.add('d-none');
        if (btnSimpan) btnSimpan.classList.add('d-none');
    }
}

function nextStep() {
    if (currentStep < totalSteps && validateStep(currentStep)) {
        document.getElementById(`step${currentStep}`)?.classList.add('d-none');
        document.getElementById(`step${currentStep + 1}`)?.classList.remove('d-none');
        currentStep++;
        updateStepIndicator();
        if (currentStep === totalSteps) updateConfirmation();
    }
}

function prevStep() {
    if (currentStep > 1) {
        document.getElementById(`step${currentStep}`)?.classList.add('d-none');
        document.getElementById(`step${currentStep - 1}`)?.classList.remove('d-none');
        currentStep--;
        updateStepIndicator();
    }
}

function cancelEdit() {
    showConfirmationModal('Apakah Anda yakin ingin membatalkan perubahan? Semua perubahan yang belum disimpan akan hilang.', () => {
        window.location.href = '../history/history.html';
    });
}

function updateConfirmation() {
  // Update other confirmation fields
  const kategoriMap = {
  kategori_network: 'Network',
  kategori_software: 'Software',
  kategori_hardware: 'Hardware',
  kategori_teknis: 'Teknis'
  };

  let layananList = '';

  Object.entries(kategoriMap).forEach(([id, label]) => {
    const select = document.getElementById(id);
    if (!select) return;

    const selected = $(select).val(); // ambil semua layanan yg dipilih
    if (selected && selected.length > 0) {
      layananList += `${label}:\n`;
      selected.forEach(val => {
        const option = Array.from(select.options).find(opt => opt.value === val);
        if (option) {
          layananList += `• ${option.text}\n`;
        }
      });
      layananList += '\n'; // spasi antar kategori
    }
  });

  document.getElementById('konfirmasiJenis').textContent = layananList.trim() || '-';

  document.getElementById('konfirmasiJenis').textContent = layananList;
  document.getElementById('konfirmasiPerangkat').textContent = document.getElementById('merk')?.value || '-';
  document.getElementById('konfirmasiLokasi').textContent = document.getElementById('lokasi')?.value || '-';
  document.getElementById('konfirmasiDetail').textContent = document.getElementById('detail')?.value || '-';

  // Handle photo confirmation
  const konfirmasiFoto = document.getElementById('konfirmasiFoto');
  const fotoInput = document.getElementById('foto_bukti');
  const existingFotoInput = document.getElementById('existing_foto');
  
  // Case 1: New photo uploaded
  if (fotoInput?.files.length > 0) {
    const file = fotoInput.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
      konfirmasiFoto.src = e.target.result;
      konfirmasiFoto.style.display = 'block';
      document.getElementById('photoError').classList.add('d-none');
    };
    reader.readAsDataURL(file);
  } 
  // Case 2: Existing photo
  else if (existingFotoInput?.value) {
    const fotoUrl = `../../assets/images/foto_bukti/${encodeURIComponent(existingFotoInput.value)}?t=${Date.now()}`;
    konfirmasiFoto.src = fotoUrl;
    konfirmasiFoto.style.display = 'block';
    
    // Check if image loads successfully
    const img = new Image();
    img.onerror = function() {
      // Case 4: Error loading existing photo
      showPhotoError('Foto tidak dapat dimuat tetapi tersimpan di sistem');
    };
    img.src = fotoUrl;
  } 
  // Case 3: No photo
  else {
    konfirmasiFoto.style.display = 'none';
    document.getElementById('photoError').classList.add('d-none');
  }
}

// ==================== Service Selection Functions ====================
function handleServiceSelection() {
    const serviceSelects = [
        document.getElementById('kategori_network'),
        document.getElementById('kategori_software'),
        document.getElementById('kategori_hardware'),
        document.getElementById('kategori_teknis')
    ].filter(el => el !== null);

    // Count selected items using Select2's val() method
    const selectedCount = serviceSelects.reduce((count, select) => {
        const values = $(select).val();
        return count + (values && values.length > 0 ? values.length : 0);
    }, 0);
}

// ==================== Form Submission ====================
async function handleEditSubmit(e) {
  e.preventDefault();

  const submitBtn = document.getElementById('btnSimpanPerubahan');
  if (!submitBtn) return;
  
  const originalText = submitBtn.innerHTML;

  try {
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Memproses...';
    submitBtn.disabled = true;

    const formElement = document.getElementById('formEditIT');
    if (!formElement) {
      throw new Error('Form tidak ditemukan');
    }

    const formData = new FormData(formElement);
    formData.append('request_id', requestId);

    // ===== 1. IMPROVED CATEGORY VALIDATION =====
    const categorySelects = {
      network: document.getElementById('kategori_network'),
      software: document.getElementById('kategori_software'),
      hardware: document.getElementById('kategori_hardware'),
      teknis: document.getElementById('kategori_teknis')
    };

    // Track selected categories and their texts
    let selectedCount = 0;
    const selectedCategories = {};

    for (const [category, select] of Object.entries(categorySelects)) {
      if (!select) {
        console.warn(`Elemen select ${category} tidak ditemukan`);
        continue;
      }

      if (select.value && select.value !== '-') {
        selectedCount++;
        selectedCategories[category] = {
          value: select.value,
          text: select.options[select.selectedIndex].text
        };
        // Add both value and text to formData
        formData.set(`kategori_${category}`, select.value);
        const selectedTexts = Array.from(select.selectedOptions).map(opt => opt.text);
        formData.set(`kategori_${category}_text`, selectedTexts.join(', '));
      } else {
        formData.delete(`kategori_${category}`);
        formData.delete(`kategori_${category}_text`);
      }
    }

    // Validation
    if (selectedCount === 0) {
      throw new Error('Pilih minimal 1 kategori');
    }

    // ===== 2. PHOTO HANDLING =====
    const fotoInput = document.getElementById('foto_bukti');
    const existingFotoInput = document.getElementById('existing_foto');

    // Case 1: Keep existing photo after error
    if (document.getElementById('photoError') && !document.getElementById('photoError').classList.contains('d-none')) {
      formData.append('use_existing_photo', '1');
    }
    // Case 2: New photo uploaded
    else if (fotoInput?.files?.length > 0) {
      const file = fotoInput.files[0];
      if (file.size > 2 * 1024 * 1024) {
        throw new Error('Ukuran file maksimal 2MB');
      }
      if (!file.type.match('image.*')) {
        throw new Error('Hanya file gambar yang diperbolehkan');
      }
    }
    // Case 3: Keep existing photo
    else if (existingFotoInput?.value) {
      formData.append('use_existing_photo', '1');
    }
    // Case 4: Remove photo
    else {
      formData.append('remove_attachment', '1');
    }

    // ===== 3. FORM SUBMISSION =====
    const response = await fetch('/kawisataA/user/assets/php/edit.php', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.message || 'Terjadi kesalahan saat memperbarui data');
    }

    showToast('Permintaan berhasil diperbarui!', 'success');
    setTimeout(() => {
      window.location.href = '/kawisataA/user/pages/history/history.html';
    }, 2000);

  } catch (error) {
    console.error('Edit error:', error);
    showErrorModal(error.message || 'Gagal memperbarui permintaan');
  } finally {
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  }
}

// ==================== Initialization ====================
document.addEventListener('DOMContentLoaded', function() {
    // Initialize elements first
    const imageModal = document.getElementById('imageModal');
    const btnLanjut = document.getElementById('btnLanjut');
    const btnKembali = document.getElementById('btnKembali');
    const btnSimpanPerubahan = document.getElementById('btnSimpanPerubahan');
    const btnBatal = document.getElementById('btnBatal');
    const serviceSelectIds = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];

    // Get request ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    requestId = urlParams.get('id');

    // Load request data
    loadRequestData()
    .then(requestData => {
        // Initialize Select2 before populating data
        serviceSelectIds.forEach(id => {
            const select = document.getElementById(id);
            if (select) {
                $(select).select2({
                    placeholder: "Pilih layanan",
                    allowClear: true,
                    width: 'resolve'
                });
            }
        });

        populateForm(requestData);

        // Handle photo based on existing data
        const foto_bukti = requestData.foto_bukti;
        if (typeof foto_bukti === 'string' && foto_bukti.trim() !== '') {
            handleExistingPhoto(foto_bukti);
        } else {
            const photoError = document.getElementById('photoError');
            if (photoError) photoError.classList.add('d-none');
        }

        // Initialize photo upload after form is populated
        initPhotoUpload();
        updatePhotoDisplay();
    })
    .catch(error => {
        console.error('Failed to load request data:', error);
        showErrorModal('Gagal memuat data permintaan: ' + error.message);
    });

    // Image modal handling
    if (imageModal) {
        imageModal.addEventListener('show.bs.modal', function(event) {
            const modalImage = document.getElementById('modalImage');
            const previewImage = document.getElementById('konfirmasiFoto');
            const button = event.relatedTarget;
            
            if (button) {
                // If triggered by a button
                const imgSrc = button.querySelector('img')?.src || button.dataset.imageSrc;
                if (modalImage && imgSrc) modalImage.src = imgSrc;
            } else if (previewImage && previewImage.src && modalImage) {
                // Default case - use preview image
                modalImage.src = previewImage.src;
            }
        });
    }

    // Service selection event listeners
    serviceSelectIds.forEach(id => {
        const select = document.getElementById(id);
        if (select) {
            $(select).on('change', handleServiceSelection);
        }
    });

    // Button event listeners
    if (btnLanjut) btnLanjut.addEventListener('click', nextStep);
    if (btnKembali) btnKembali.addEventListener('click', prevStep);
    if (btnSimpanPerubahan) btnSimpanPerubahan.addEventListener('click', handleEditSubmit);
    if (btnBatal) btnBatal.addEventListener('click', cancelEdit);

    // Initialize UI state
    handleServiceSelection();
    updateStepIndicator();
});