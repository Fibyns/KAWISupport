document.addEventListener("DOMContentLoaded", function() {
    const isInsidePages = window.location.pathname.includes('/user/pages/');

    const basePathAPI = isInsidePages ? '../../assets/php/' : 'assets/php/';
    const basePathImage = isInsidePages ? '../../assets/images/' : 'assets/images/';

    fetchProfileData();

    function fetchProfileData() {
        const xhr = new XMLHttpRequest();
        xhr.open("GET", basePathAPI + "profile.php", true);
        xhr.onload = function() {
            if (xhr.status === 200) {
                try {
                    const data = JSON.parse(xhr.responseText);
                    if (data && !data.error) {
                        updateProfileElements(data);
                        localStorage.setItem('lastProfileUpdate', JSON.stringify({
                            timestamp: new Date().getTime(),
                            data: data
                        }));
                    } else {
                        console.error('Error:', data.error);
                        // ✅ Redirect ke halaman login (auth) jika error
                        window.location.href = '/kawisataA/auth.html';
                    }

                } catch (e) {
                    console.error('Error parsing JSON:', e);
                    // ✅ Redirect ke login jika response tidak valid
                    window.location.href = '/kawisataA/auth.html';
                }
            } else {
                console.error('Error fetching profile data:', xhr.statusText);
            }
        };
        xhr.onerror = function() {
            console.error('Request failed');
        };
        xhr.send();
    }

    function updateProfileElements(data) {
        document.querySelectorAll('.username').forEach(el => el.textContent = data.username || '-');
        setProfileText('profileEmail', data.email);
        setProfileText('profileNIPP', data.nipp);
        setProfileText('profileUnit', data.unit);
        setProfileText('profileNohp', data.nohp);
        updateProfileImage(data.profile_photo);
        fillEditProfileForm(data);
    }

    function setProfileText(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value || '-';
    }

    function updateProfileImage(profilePhoto) {
        const timestamp = new Date().getTime();
        const imageUrl = profilePhoto 
            ? `${basePathImage}profile_photos/${profilePhoto}?t=${timestamp}`
            : `${basePathImage}faces/face1.jpg`;

        document.querySelectorAll('.profile-image').forEach(img => {
            img.src = imageUrl;
        });
    }

    function fillEditProfileForm(data) {
        const fields = {
            editUsername: data.username,
            editEmail: data.email,
            editNIPP: data.nipp,
            editUnit: data.unit,
            editNohp: data.nohp
        };

        for (const [id, value] of Object.entries(fields)) {
            const input = document.getElementById(id);
            if (input) input.value = value || '';
        }
    }

    const photoInput = document.getElementById('editPhoto');
    if (photoInput) {
        photoInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(event) {
                document.querySelectorAll('.profile-image').forEach(img => {
                    img.src = event.target.result;
                });

                uploadProfilePhoto(file);
            };
            reader.readAsDataURL(file);
        });
    }

    function uploadProfilePhoto(file) {
        const formData = new FormData();
        formData.append('profile_photo', file);

        const xhr = new XMLHttpRequest();
        xhr.open("POST", basePathAPI + "profile.php", true); // Menggunakan basePathAPI
        
        xhr.onload = function() {
            if (xhr.status === 200) {
                try {
                    const response = JSON.parse(xhr.responseText);
                    if (response.success) {
                        localStorage.setItem('lastProfileUpdate', JSON.stringify({
                            timestamp: new Date().getTime(),
                            photoUpdated: true,
                            newPhoto: response.file_name
                        }));
                        fetchProfileData();
                    } else {
                        console.error('Upload error:', response.error);
                        alert('Failed to upload photo: ' + response.error);
                    }
                } catch (e) {
                    console.error('Error parsing response:', e);
                }
            } else {
                console.error('Upload failed:', xhr.statusText);
            }
        };
        
        xhr.onerror = function() {
            console.error('Upload request failed');
        };
        
        xhr.send(formData);
    }

    const saveBtn = document.getElementById('saveProfileBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', function() {
            const profileData = {
                username: document.getElementById('editUsername').value,
                email: document.getElementById('editEmail').value,
                nipp: document.getElementById('editNIPP').value,
                unit: document.getElementById('editUnit').value,
                nohp: document.getElementById('editNohp').value,
                currentPassword: document.getElementById('currentPassword').value,
                newPassword: document.getElementById('newPassword').value,
                confirmPassword: document.getElementById('confirmPassword').value
            };

            const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;

            // Validasi password jika diisi
            if (profileData.newPassword || profileData.confirmPassword || profileData.currentPassword) {
                if (!passwordPattern.test(profileData.newPassword)) {
                    alert("Password harus minimal 8 karakter dan mengandung huruf, angka, dan karakter khusus.");
                    return;
                }
                if (profileData.newPassword.length < 8) {
                    alert("Password baru minimal 8 karakter.");
                    return;
                }
                if (profileData.newPassword !== profileData.confirmPassword) {
                    alert("Konfirmasi password tidak cocok.");
                    return;
                }
                if (!profileData.currentPassword) {
                    alert("Masukkan password saat ini untuk mengganti password.");
                    return;
                }
            }


            const xhr = new XMLHttpRequest();
            xhr.open("POST", basePathAPI + "profile.php", true); // Menggunakan basePathAPI
            xhr.setRequestHeader("Content-Type", "application/json");
            
            xhr.onload = function() {
                if (xhr.status === 200) {
                    try {
                        const response = JSON.parse(xhr.responseText);
                        if (response.success) {
                            alert('Profile updated successfully!');
                            localStorage.setItem('lastProfileUpdate', JSON.stringify({
                                timestamp: new Date().getTime(),
                                data: profileData
                            }));

                            const modalEl = document.getElementById('editProfileModal');
                            if (modalEl) {
                                const modal = bootstrap.Modal.getInstance(modalEl);
                                if (modal) modal.hide();
                            }

                            fetchProfileData();
                        } else {
                            alert('Error updating profile: ' + (response.error || 'Unknown error'));
                        }
                    } catch (e) {
                        console.error('Error parsing response:', e);
                    }
                } else {
                    console.error('Update failed:', xhr.statusText);
                }
            };
            
            xhr.onerror = function() {
                console.error('Request failed while updating profile');
            };
            
            xhr.send(JSON.stringify(profileData));
        });
    }

    window.addEventListener('storage', function(event) {
        if (event.key === 'lastProfileUpdate') {
            try {
                const update = JSON.parse(event.newValue);
                
                if (update.photoUpdated) {
                    const timestamp = new Date().getTime();
                    document.querySelectorAll('.profile-image').forEach(img => {
                        img.src = img.src.split('?')[0] + '?t=' + timestamp;
                    });
                    fetchProfileData();
                } else if (update.data) {
                    updateProfileElements(update.data);
                }
            } catch (e) {
                console.error('Error processing storage update:', e);
            }
        }
    });
});