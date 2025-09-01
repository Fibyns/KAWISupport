<?php
session_start();
header('Content-Type: application/json');
include("../../../user/assets/php/db.php");

try {
    // Validate user session
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'User belum login']);
        exit;
    }

    // Get request ID from GET parameter
    $requestId = $_GET['id'] ?? null;
    $user_id = $_SESSION['user_id'];

    if (empty($requestId)) {
        echo json_encode(['success' => false, 'message' => 'ID permintaan tidak valid']);
        exit;
    }

    // Query to get request data
    $stmt = $conn->prepare("SELECT 
        id, kategori_network, kategori_software, kategori_hardware, kategori_teknis,
        merk, lokasi, detail, foto_bukti
        FROM pengajuan WHERE id = ? AND user_id = ?");
    $stmt->bind_param("ii", $requestId, $user_id);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Permintaan tidak ditemukan atau tidak dapat diakses']);
        exit;
    }

    $request = $result->fetch_assoc();

    echo json_encode(['success' => true, 'request' => $request]);
    $stmt->close();

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'System error: ' . $e->getMessage()]);
}
?>