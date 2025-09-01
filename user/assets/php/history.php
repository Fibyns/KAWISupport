<?php
session_start();
header('Content-Type: application/json');
include("../../../user/assets/php/db.php");

// Cek apakah pengguna sudah login
if (!isset($_SESSION['user_id'])) {
    header("Location: ../../auth/auth.html"); // Redirect ke login jika belum login
    exit;
}

$user_id = $_SESSION['user_id']; // Ambil ID pengguna dari sesi login

// Query untuk mengambil data hanya milik user yang login
$sql = "SELECT * FROM pengajuan WHERE user_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id); // i = integer
$stmt->execute();
$result = $stmt->get_result();

$historyData = array(); // Array untuk menyimpan data

if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $historyData[] = array(
            'id' => $row['id'], // ← ini WAJIB ditambahkan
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
        );
    }
    echo json_encode($historyData);
} else {
    echo json_encode([]); // Tidak ada data untuk user ini
}

$conn->close();
?>
