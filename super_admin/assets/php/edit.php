<?php
session_start();
header('Content-Type: application/json');
include("../../../user/assets/php/db.php");

// Set default timezone
date_default_timezone_set('Asia/Jakarta');

try {
    // Validasi session user
    if (!isset($_SESSION['user_id'])) {
        throw new Exception('User belum login');
    }

    $user_id = $_SESSION['user_id'];
    $requestId = $_POST['requestId'] ?? null;

    // Validasi ID request
    if (empty($requestId)) {
        throw new Exception('ID permintaan tidak valid');
    }

    // Validasi field required
    $requiredFields = [
        'kategori_network', 'kategori_software', 
        'kategori_hardware', 'kategori_teknis',
        'merk', 'lokasi', 'detail', 'alasan'
    ];

    $data = [];
    foreach ($requiredFields as $field) {
        $data[$field] = $_POST[$field] ?? '';
    }

    // Cek kepemilikan request
    $stmt_check = $conn->prepare("SELECT id FROM pengajuan WHERE id = ? AND user_id = ?");
    $stmt_check->bind_param("ii", $requestId, $user_id);
    $stmt_check->execute();
    $result = $stmt_check->get_result();

    if ($result->num_rows === 0) {
        throw new Exception('Permintaan tidak ditemukan atau tidak dapat diakses');
    }

    // Update data di database
    $stmt_update = $conn->prepare("UPDATE pengajuan SET 
        kategori_network = ?,
        kategori_software = ?,
        kategori_hardware = ?,
        kategori_teknis = ?,
        merk = ?,
        lokasi = ?,
        detail = ?,
        alasan = ?,
        updated_at = NOW()
        WHERE id = ? AND user_id = ?");

    $stmt_update->bind_param(
        "ssssssssii",
        $data['kategori_network'],
        $data['kategori_software'],
        $data['kategori_hardware'],
        $data['kategori_teknis'],
        $data['merk'],
        $data['lokasi'],
        $data['detail'],
        $data['alasan'],
        $requestId,
        $user_id
    );

    if ($stmt_update->execute()) {
        echo json_encode([
            'success' => true, 
            'message' => 'Permintaan berhasil diperbarui',
            'updated_at' => date('Y-m-d H:i:s')
        ]);
    } else {
        throw new Exception('Gagal memperbarui permintaan: ' . $conn->error);
    }

    $stmt_check->close();
    $stmt_update->close();
    $conn->close();

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false, 
        'message' => $e->getMessage()
    ]);
    exit;
}
?>