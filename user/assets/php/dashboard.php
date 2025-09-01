<?php
session_start();
header('Content-Type: application/json');

// Koneksi ke database
require '../../../user/assets/php/db.php'; // pastikan file ini menginisialisasi $conn (mysqli)

// Cek session login
if (!isset($_SESSION['user_id'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Unauthorized access'
    ]);
    exit;
}

$user_id = $_SESSION['user_id'];
$response = [
    'success' => true,
    'nama' => '',
    'status_counts' => [
        'pending' => 0,
        'in-progress' => 0,
        'complete' => 0,
        'cancel' => 0
    ],
    'total_requests' => 0
];

// Ambil nama user dari tabel acc (bukan dari pengajuan)
$queryNama = "SELECT username FROM acc WHERE id = $user_id";
$resultNama = mysqli_query($conn, $queryNama);
if ($resultNama && mysqli_num_rows($resultNama) > 0) {
    $row = mysqli_fetch_assoc($resultNama);
    $response['nama'] = $row['username'];
} else {
    echo json_encode([
        'success' => false,
        'message' => 'User not found'
    ]);
    exit;
}

// Ambil status pengajuan user dari tabel pengajuan berdasarkan user_id
$queryStatus = "SELECT LOWER(status) AS status, COUNT(*) AS jumlah 
                FROM pengajuan 
                WHERE user_id = $user_id 
                GROUP BY status";

$resultStatus = mysqli_query($conn, $queryStatus);
if ($resultStatus) {
    while ($row = mysqli_fetch_assoc($resultStatus)) {
        $key = $row['status'];
        if (array_key_exists($key, $response['status_counts'])) {
            $response['status_counts'][$key] = (int)$row['jumlah'];
        }
    }
}

// Hitung total permintaan
$response['total_requests'] = array_sum($response['status_counts']);

// Output JSON
echo json_encode($response);

mysqli_close($conn);
?>
