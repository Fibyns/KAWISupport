<?php
session_start();
include("../../../user/assets/php/db.php");

// Check if it's a file upload request
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_FILES['profile_photo'])) {
    handleProfilePhotoUpload();
    exit;
}

// Handle regular profile data updates
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    updateProfileData();
    exit;
}

// Default case - fetch profile data
fetchProfileData();

function handleProfilePhotoUpload() {
    global $conn;
    
    $targetDir = "../../../user/assets/images/profile_photos/";
    if (!file_exists($targetDir)) {
        mkdir($targetDir, 0777, true);
    }
    
    $fileName = uniqid() . '_' . basename($_FILES['profile_photo']['name']);
    $targetFile = $targetDir . $fileName;
    
    // Check if file is an actual image
    $check = getimagesize($_FILES['profile_photo']['tmp_name']);
    if ($check === false) {
        echo json_encode(["error" => "File is not an image"]);
        exit;
    }
    
    // Check file size (5MB max)
    if ($_FILES['profile_photo']['size'] > 5000000) {
        echo json_encode(["error" => "File is too large (max 5MB)"]);
        exit;
    }
    
    // Allow certain file formats
    $imageFileType = strtolower(pathinfo($targetFile, PATHINFO_EXTENSION));
    if (!in_array($imageFileType, ['jpg', 'jpeg', 'png', 'gif'])) {
        echo json_encode(["error" => "Only JPG, JPEG, PNG & GIF files are allowed"]);
        exit;
    }
    
    if (move_uploaded_file($_FILES['profile_photo']['tmp_name'], $targetFile)) {
        $userId = $_SESSION['user_id'];
        $sql = "UPDATE acc SET profile_photo = ? WHERE id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("si", $fileName, $userId);
        
        if ($stmt->execute()) {
            echo json_encode(["success" => true, "photo_path" => $fileName]);
        } else {
            echo json_encode(["error" => "Database update failed"]);
        }
        $stmt->close();
    } else {
        echo json_encode(["error" => "File upload failed"]);
    }
}

function updateProfileData() {
    global $conn;

    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($data['username'], $data['email'], $data['nipp'], $data['unit'], $data['nohp'])) {
        echo json_encode(["error" => "Incomplete data"]);
        exit;
    }

    $userId = $_SESSION['user_id'];

    // Update profil umum
    $sql = "UPDATE acc SET username = ?, email = ?, nipp = ?, unit = ?, nohp = ? WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("sssssi", $data['username'], $data['email'], $data['nipp'], $data['unit'], $data['nohp'], $userId);
    $stmt->execute();
    $stmt->close();

    // ===== Tambahan: Proses ganti password jika ada =====
    $currentPassword = $data['currentPassword'] ?? '';
    $newPassword     = $data['newPassword'] ?? '';
    $confirmPassword = $data['confirmPassword'] ?? '';

    if (!empty($currentPassword) || !empty($newPassword) || !empty($confirmPassword)) {
        // Validasi dasar
        if (strlen($newPassword) < 8) {
            echo json_encode(["success" => false, "error" => "Password baru minimal 8 karakter"]);
            exit;
        }
        if ($newPassword !== $confirmPassword) {
            echo json_encode(["success" => false, "error" => "Konfirmasi password tidak cocok"]);
            exit;
        }

        // Ambil hash lama dari DB
        $stmt = $conn->prepare("SELECT password FROM acc WHERE id = ?");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $stmt->bind_result($oldHash);
        $stmt->fetch();
        $stmt->close();

        if (!password_verify($currentPassword, $oldHash)) {
            echo json_encode(["success" => false, "error" => "Password saat ini salah"]);
            exit;
        }

        if (!preg_match('/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/', $newPassword)) {
            echo json_encode(["success" => false, "error" => "Password harus mengandung huruf, angka, dan karakter khusus (@$!%*#?&) serta minimal 8 karakter."]);
            exit;
        }

        // Update password baru
        $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
        $stmt = $conn->prepare("UPDATE acc SET password = ? WHERE id = ?");
        $stmt->bind_param("si", $newHash, $userId);
        $stmt->execute();
        $stmt->close();
    }

    echo json_encode(["success" => true]);
}

function fetchProfileData() {
    global $conn;

    if (!isset($_SESSION['user_id'])) {
        echo json_encode(["error" => "Unauthorized"]);
        exit;
    }

    $userId = $_SESSION['user_id'];
    $sql = "SELECT username, email, nipp, unit, nohp, profile_photo, status_aktif FROM acc WHERE id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $profile = $result->fetch_assoc();

        // Cek apakah akun nonaktif
        if ($profile['status_aktif'] === 'Non-Aktif') {
            echo json_encode(["error" => "Akun nonaktif"]);
            exit;
        }

        // Hapus status_aktif agar tidak dikirim ke client (opsional)
        unset($profile['status_aktif']);

        echo json_encode($profile);
    } else {
        echo json_encode(["error" => "Profile not found"]);
    }

    $stmt->close();
}


$conn->close();
?>