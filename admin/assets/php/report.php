<?php
session_start();
header('Content-Type: application/json');
include("../../../admin/assets/php/db.php");

// Ambil parameter GET
$startDate = isset($_GET['start_date']) ? $_GET['start_date'] : null;
$endDate = isset($_GET['end_date']) ? $_GET['end_date'] : null;

// Debug log
error_log("Start Date: " . $startDate);
error_log("End Date: " . $endDate);

// Siapkan query
if ($startDate && $endDate) {
    // Validasi dan konversi format tanggal
    $startDateFormatted = date('Y-m-d', strtotime($startDate));
    $endDateFormatted = date('Y-m-d', strtotime($endDate));

    $query = "SELECT * FROM pengajuan 
              WHERE DATE(created_at) BETWEEN ? AND ?
              ORDER BY created_at DESC";

    $stmt = $conn->prepare($query);
    if (!$stmt) {
        error_log("Prepare failed: " . $conn->error);
        die(json_encode(["error" => "Prepare failed"]));
    }

    $stmt->bind_param("ss", $startDateFormatted, $endDateFormatted);
    $stmt->execute();
    $result = $stmt->get_result();
} else {
    // Query semua data
    $query = "SELECT * FROM pengajuan ORDER BY created_at DESC";
    $result = $conn->query($query);
}

// Cek error query
if (!$result) {
    error_log("Query error: " . $conn->error);
    die(json_encode(["error" => "Query failed"]));
}

// Fetch data
$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

// Debug log jumlah data
error_log("Data count: " . count($data));

// Tutup koneksi
if (isset($stmt)) {
    $stmt->close();
}
$conn->close();

// Output JSON
echo json_encode($data);
?>
