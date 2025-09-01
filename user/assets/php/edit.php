<?php
session_start();
header('Content-Type: application/json');
include("../../../user/assets/php/db.php");

try {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'User belum login']);
        exit;
    }

    $requestId = filter_input(INPUT_POST, 'request_id', FILTER_VALIDATE_INT);
    $user_id = $_SESSION['user_id'];

    if (!$requestId) {
        echo json_encode(['success' => false, 'message' => 'ID permintaan tidak valid']);
        exit;
    }

    // Convert kategori array to comma-separated string if needed
    $categoryTexts = [
        'network' => isset($_POST['kategori_network_text']) ? (is_array($_POST['kategori_network_text']) ? implode(', ', $_POST['kategori_network_text']) : trim($_POST['kategori_network_text'])) : '',
        'software' => isset($_POST['kategori_software_text']) ? (is_array($_POST['kategori_software_text']) ? implode(', ', $_POST['kategori_software_text']) : trim($_POST['kategori_software_text'])) : '',
        'hardware' => isset($_POST['kategori_hardware_text']) ? (is_array($_POST['kategori_hardware_text']) ? implode(', ', $_POST['kategori_hardware_text']) : trim($_POST['kategori_hardware_text'])) : '',
        'teknis' => isset($_POST['kategori_teknis_text']) ? (is_array($_POST['kategori_teknis_text']) ? implode(', ', $_POST['kategori_teknis_text']) : trim($_POST['kategori_teknis_text'])) : ''
    ];

    $selectedCount = 0;
    foreach ($categoryTexts as $text) {
        if (!empty($text) && $text !== '-') $selectedCount++;
    }

    if ($selectedCount === 0) {
        echo json_encode(['success' => false, 'message' => 'Pilih minimal 1 kategori']);
        exit;
    }

    $requiredFields = ['merk', 'lokasi', 'detail'];
    $formData = [];
    foreach ($requiredFields as $field) {
        if (empty($_POST[$field])) {
            echo json_encode(['success' => false, 'message' => "Field $field harus diisi"]);
            exit;
        }
        $formData[$field] = trim($_POST[$field]);
    }

    $stmt_check = $conn->prepare("SELECT foto_bukti FROM pengajuan WHERE id = ? AND user_id = ?");
    $stmt_check->bind_param("ii", $requestId, $user_id);
    $stmt_check->execute();
    $result = $stmt_check->get_result();

    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Permintaan tidak ditemukan atau tidak memiliki akses']);
        exit;
    }

    $row = $result->fetch_assoc();
    $oldPhoto = $row['foto_bukti'];
    $newPhotoName = $oldPhoto;

    if (!empty($_POST['remove_attachment'])) {
        if (!empty($oldPhoto)) {
            $photoPath = "../../../user/assets/images/foto_bukti/$oldPhoto";
            if (file_exists($photoPath)) unlink($photoPath);
        }
        $newPhotoName = '';
    } elseif (!empty($_POST['use_existing_photo'])) {
        $newPhotoName = $oldPhoto;
    } elseif (isset($_FILES['foto_bukti']) && $_FILES['foto_bukti']['error'] === UPLOAD_ERR_OK) {
        $allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
        $fileType = mime_content_type($_FILES['foto_bukti']['tmp_name']);

        if (!in_array($fileType, $allowedTypes)) {
            echo json_encode(['success' => false, 'message' => 'Hanya file gambar (JPEG, PNG, GIF) yang diperbolehkan']);
            exit;
        }

        if ($_FILES['foto_bukti']['size'] > 2 * 1024 * 1024) {
            echo json_encode(['success' => false, 'message' => 'Ukuran file maksimal 2MB']);
            exit;
        }

        $uploadDir = "../../../user/assets/images/foto_bukti/";
        $newFileName = 'bukti_' . uniqid() . '_' . basename($_FILES['foto_bukti']['name']);

        if (move_uploaded_file($_FILES['foto_bukti']['tmp_name'], $uploadDir . $newFileName)) {
            if (!empty($oldPhoto)) {
                $oldPath = $uploadDir . $oldPhoto;
                if (file_exists($oldPath)) unlink($oldPath);
            }
            $newPhotoName = $newFileName;
        } else {
            echo json_encode(['success' => false, 'message' => 'Gagal menyimpan file upload']);
            exit;
        }
    }

    $stmt_update = $conn->prepare("UPDATE pengajuan SET 
        kategori_network = ?,
        kategori_software = ?,
        kategori_hardware = ?,
        kategori_teknis = ?,
        merk = ?,
        lokasi = ?,
        detail = ?,
        foto_bukti = ?,
        updated_at = NOW()
        WHERE id = ? AND user_id = ?");

    $stmt_update->bind_param(
        "ssssssssii",
        $categoryTexts['network'],
        $categoryTexts['software'],
        $categoryTexts['hardware'],
        $categoryTexts['teknis'],
        $formData['merk'],
        $formData['lokasi'],
        $formData['detail'],
        $newPhotoName,
        $requestId,
        $user_id
    );

    if ($stmt_update->execute()) {
        echo json_encode([
            'success' => true,
            'message' => 'Permintaan berhasil diperbarui',
            'updated_at' => date('Y-m-d H:i:s'),
            'foto_bukti' => $newPhotoName ? 'user/assets/images/foto_bukti/' . $newPhotoName : null
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Gagal memperbarui permintaan: ' . $stmt_update->error]);
    }

    $stmt_check->close();
    $stmt_update->close();
    $conn->close();

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'System error: ' . $e->getMessage()]);
    if (isset($stmt_check)) $stmt_check->close();
    if (isset($stmt_update)) $stmt_update->close();
    if (isset($conn)) $conn->close();
}
?>