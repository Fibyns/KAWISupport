let currentStep = 1;
const totalSteps = document.querySelectorAll('.step-content').length;
let requestId = null;

// Fungsi untuk menampilkan toast notification
function showToast(message, type = 'primary') {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  
  toastMessage.textContent = message;
  toast.className = `toast align-items-center text-white bg-${type} position-fixed bottom-0 end-0 m-3 show`;
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 5000);
}

// Fungsi untuk menampilkan modal error
function showErrorModal(message) {
  const modalBody = document.getElementById('errorModalBody');
  modalBody.textContent = message;
  
  const modal = new bootstrap.Modal(document.getElementById('errorModal'));
  modal.show();
}

// Fungsi untuk memuat data permintaan yang akan diedit
function loadRequestData() {
    const urlParams = new URLSearchParams(window.location.search);
    requestId = urlParams.get('id');
    
    if (!requestId) {
        showErrorModal('ID permintaan tidak valid');
        setTimeout(() => {
            window.location.href = '../history/history.html';
        }, 1500);
        return;
    }
    
    fetch(`../../assets/php/get_edit.php?id=${requestId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                populateForm(data.request);
            } else {
                showErrorModal('Gagal memuat data permintaan: ' + data.message);
                setTimeout(() => {
                    window.location.href = '../history/history.html';
                }, 1500);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showErrorModal('Terjadi kesalahan saat memuat data permintaan');
        });
}

// Fungsi untuk menampilkan modal konfirmasi custom
function showConfirmationModal(message, callback) {
    const modal = document.getElementById('confirmationModal');
    const modalBody = document.getElementById('confirmationModalBody');
    const confirmBtn = document.getElementById('confirmActionBtn');
    
    modalBody.textContent = message;
    
    // Hapus event listener sebelumnya untuk menghindari duplikasi
    confirmBtn.replaceWith(confirmBtn.cloneNode(true));
    document.getElementById('confirmActionBtn').addEventListener('click', function() {
        bootstrap.Modal.getInstance(modal).hide();
        callback();
    });
    
    new bootstrap.Modal(modal).show();
}

// Fungsi untuk mengisi form dengan data
function populateForm(requestData) {
    const kategoriElements = {
        network: document.getElementById('kategori_network'),
        software: document.getElementById('kategori_software'),
        hardware: document.getElementById('kategori_hardware'),
        teknis: document.getElementById('kategori_teknis')
    };

    Object.keys(kategoriElements).forEach(category => {
        const selectElement = kategoriElements[category];
        const fieldValue = requestData[`kategori_${category}`]; // Misal: "Internet" atau "Software"

        if (fieldValue && fieldValue !== '-') {
            // Cek dulu apakah ada option dengan value sama persis seperti fieldValue
            const optionExists = Array.from(selectElement.options).some(opt => opt.value === fieldValue);
            
            if (optionExists) {
                selectElement.value = fieldValue; // langsung set kalau value ada
            } else {
                // Kalau tidak ada, buat option baru yang sesuai
                const newOption = new Option(fieldValue + " (Data sebelumnya)", fieldValue, true, true);
                selectElement.appendChild(newOption);
                selectElement.value = fieldValue;
            }
        } else {
            selectElement.value = '-'; // default kosong
        }
    });

    // Isi field lainnya seperti biasa
    document.getElementById('merk').value = requestData.merk || '';
    document.getElementById('lokasi').value = requestData.lokasi || '';
    document.getElementById('detail').value = requestData.detail || '';
    document.getElementById('alasan').value = requestData.alasan || '';
    document.getElementById('requestId').value = requestData.id;

    document.getElementById('btnKirim')?.classList.add('d-none');
    document.getElementById('btnSimpanPerubahan')?.classList.add('d-none');
}

// Update step indicator dan progress bar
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

    if (currentStep === 1) {
    if (btnBatal) btnBatal.classList.remove('d-none');
    if (btnKembali) btnKembali.classList.add('d-none');
} else {
    if (btnBatal) btnBatal.classList.add('d-none');
    if (btnKembali) {
        btnKembali.classList.remove('d-none');
        btnKembali.textContent = 'Kembali';
        btnKembali.onclick = prevStep;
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

// Navigasi ke step selanjutnya
function nextStep() {
    if (currentStep < totalSteps && validateStep(currentStep)) {
        const currentStepElement = document.getElementById(`step${currentStep}`);
        const nextStepElement = document.getElementById(`step${currentStep + 1}`);
        
        if (currentStepElement) currentStepElement.classList.add('d-none');
        if (nextStepElement) nextStepElement.classList.remove('d-none');
        
        currentStep++;
        updateStepIndicator();
        
        if (currentStep === totalSteps) {
            updateConfirmation();
        }
    }
}

// Navigasi ke step sebelumnya
function prevStep() {
    if (currentStep > 1) {
        const currentStepElement = document.getElementById(`step${currentStep}`);
        const prevStepElement = document.getElementById(`step${currentStep - 1}`);
        
        if (currentStepElement) currentStepElement.classList.add('d-none');
        if (prevStepElement) prevStepElement.classList.remove('d-none');
        
        currentStep--;
        updateStepIndicator();
    }
}

// Kembali ke halaman history
function cancelEdit() {
    showConfirmationModal('Apakah Anda yakin ingin membatalkan perubahan? Semua perubahan yang belum disimpan akan hilang.', function() {
        window.location.href = '../history/history.html';
    });
}

// Validasi setiap step
function validateStep(step) {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (step === 1) {
        const layananDipilih = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'].some(id => {
            const el = document.getElementById(id);
            return el && el.selectedIndex > 0;
        });

        if (!layananDipilih) {
            alert("Pilih minimal 1 kategori layanan!");
            return false;
        }
        return true;
    } else if (step === 2) {
        const merk = document.getElementById('merk')?.value.trim();
        const lokasi = document.getElementById('lokasi')?.value.trim();
        const detail = document.getElementById('detail')?.value.trim();
        const alasan = document.getElementById('alasan')?.value.trim();

        if (!merk || !lokasi || !detail || !alasan) {
            alert("Harap isi semua (Merk, Lokasi, Detail, Alasan)!");
            return false;
        }
        return true;
    }

    return true;
}

// update konfirmasi
function updateConfirmation() {
    let layananList = [];
    const jenis = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];

    for (const id of jenis) {
        const selectElement = document.getElementById(id);
        if (selectElement && selectElement.selectedIndex > 0) {
            layananList.push(selectElement.options[selectElement.selectedIndex].text);
        }
    }

    const layanan = layananList.length > 0 
        ? layananList.map(item => '• ' + item).join('<br>') 
        : '-';


    const konfirmasiJenis = document.getElementById('konfirmasiJenis');
    const konfirmasiPerangkat = document.getElementById('konfirmasiPerangkat');
    const konfirmasiLokasi = document.getElementById('konfirmasiLokasi');
    const konfirmasiDetail = document.getElementById('konfirmasiDetail');
    const konfirmasiAlasan = document.getElementById('konfirmasiAlasan');
    const attachmentName = document.getElementById('attachmentName')?.textContent;

    if (konfirmasiJenis) konfirmasiJenis.innerHTML = layanan;
    if (konfirmasiPerangkat) konfirmasiPerangkat.textContent = document.getElementById('merk')?.value || '-';
    if (konfirmasiLokasi) konfirmasiLokasi.textContent = document.getElementById('lokasi')?.value || '-';
    if (konfirmasiDetail) konfirmasiDetail.textContent = document.getElementById('detail')?.value || '-';
    if (konfirmasiAlasan) konfirmasiAlasan.textContent = document.getElementById('alasan')?.value || '-';
}

document.getElementById('formPermintaanIT').addEventListener('submit', handleEditSubmit);

// Fungsi untuk menangani submit edit
function handleEditSubmit(e) {
    e.preventDefault();

    if (!validateStep(currentStep)) {
        return;
    }

    const formElement = document.getElementById('formPermintaanIT');
    const formData = new FormData(formElement);
    formData.append('requestId', requestId);

    // Ambil teks dari pilihan select
    const kategoriSelects = ['kategori_network', 'kategori_software', 'kategori_hardware', 'kategori_teknis'];
    kategoriSelects.forEach(id => {
        const select = document.getElementById(id);
        if (select && select.selectedIndex > 0) {
            formData.set(id, select.options[select.selectedIndex].text);
        }
    });

    fetch('../../assets/php/edit.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showToast('Permintaan berhasil diperbarui!', 'success');
            setTimeout(() => {
                window.location.href = '../history/history.html';
            }, 2000);
        } else {
            showErrorModal('Gagal memperbarui permintaan: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showErrorModal('Terjadi kesalahan saat memperbarui permintaan');
    });
}

// Event saat DOM selesai dimuat
document.addEventListener('DOMContentLoaded', function () {
    loadRequestData();

    // Tambahkan event listener
    document.getElementById('btnLanjut')?.addEventListener('click', nextStep);
    document.getElementById('btnKembali')?.addEventListener('click', prevStep);
    document.getElementById('btnSimpanPerubahan')?.addEventListener('click', handleEditSubmit);
    document.getElementById('btnBatal')?.addEventListener('click', cancelEdit);
    
    const removeAttachment = document.getElementById('removeAttachment');
    if (removeAttachment) {
        removeAttachment.addEventListener('click', function() {
            showConfirmationModal('Apakah Anda yakin ingin menghapus lampiran?', function() {
                const attachmentContainer = document.getElementById('currentAttachment');
                const attachmentName = document.getElementById('attachmentName');
                
                if (attachmentContainer) attachmentContainer.classList.add('d-none');
                if (attachmentName) attachmentName.textContent = '';
                
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = 'remove_attachment';
                input.value = '1';
                document.getElementById('formPermintaanIT').appendChild(input);
                
                showToast('Lampiran telah dihapus', 'info');
            });
        });
    }

    updateStepIndicator();
});