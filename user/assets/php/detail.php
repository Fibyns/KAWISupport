<?php
session_start();
header('Content-Type: application/json');
include("../../../user/assets/php/db.php");

// Cek apakah pengguna sudah login
if (!isset($_SESSION['user_id'])) {
    header("Location: ../../auth/auth.html");
    exit;
}

$user_id = $_SESSION['user_id'];

// Validasi parameter id
if (!isset($_GET['id'])) {
    echo json_encode([
        'success' => false,
        'message' => 'ID tidak ditemukan'
    ]);
    exit;
}

$id = intval($_GET['id']);

// Query data hanya milik user yang login
$sql = "SELECT *
        FROM pengajuan
        WHERE id = ? AND user_id = ?
        LIMIT 1";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $id, $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();

    echo json_encode([
        'success' => true,
        'id' => $row['id'],
        'network' => $row['kategori_network'],
        'software' => $row['kategori_software'],
        'hardware' => $row['kategori_hardware'],
        'teknis' => $row['kategori_teknis'],
        'merk' => $row['merk'],
        'lokasi' => $row['lokasi'],
        'detail' => $row['detail'],
        'created_at' => $row['created_at'],
        'status' => $row['status'],
        'foto_bukti' => $row['foto_bukti'] ?? null
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Data tidak ditemukan'
    ]);
}

$conn->close();
?>