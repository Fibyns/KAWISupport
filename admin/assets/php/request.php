<?php
session_start();
include("../../../admin/assets/php/db.php");

// Validasi akses login dan role
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
    http_response_code(401);
    echo json_encode(["error" => "Unauthorized"]);
    exit;
}

// ====== HANDLE UPDATE STATUS PENGAJUAN ======
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['pengajuan_id'], $_POST['status'])) {
    $requestId  = intval($_POST['pengajuan_id']);
    $newStatus  = $_POST['status'];
    $userId     = $_SESSION['user_id'];

    // Ambil status lama
    $stmtOld = $conn->prepare("SELECT status FROM pengajuan WHERE id = ?");
    $stmtOld->bind_param("i", $requestId);
    $stmtOld->execute();
    $resultOld = $stmtOld->get_result();
    $oldStatus = $resultOld->fetch_assoc()['status'] ?? 'pending';

    // Jika status tidak berubah, hentikan
    if ($oldStatus === $newStatus) {
        echo "Status unchanged";
        exit;
    }

    // Update status baru
    $stmtUpdate = $conn->prepare("UPDATE pengajuan SET status = ?, updated_at = NOW() WHERE id = ?");
    $stmtUpdate->bind_param("si", $newStatus, $requestId);
    $stmtUpdate->execute();

    // Simpan log perubahan status
    $stmtLog = $conn->prepare("
        INSERT INTO pengajuan_log (pengajuan_id, status_lama, status_baru, diubah_oleh)
        VALUES (?, ?, ?, ?)
    ");
    $stmtLog->bind_param("issi", $requestId, $oldStatus, $newStatus, $userId);
    $stmtLog->execute();

    echo "Status updated";
    exit;
}

// ====== GET LOG STATUS PENGAJUAN ======
if (isset($_GET['action']) && $_GET['action'] === 'get_logs' && isset($_GET['pengajuan_id'])) {
    $pengajuanId = intval($_GET['pengajuan_id']);

    $stmt = $conn->prepare("
        SELECT 
            pl.status_lama, 
            pl.status_baru, 
            pl.created_at AS waktu, 
            acc.username
        FROM pengajuan_log pl
        LEFT JOIN acc ON pl.diubah_oleh = acc.id
        WHERE pl.pengajuan_id = ?
        ORDER BY pl.created_at DESC
    ");
    $stmt->bind_param("i", $pengajuanId);
    $stmt->execute();
    $result = $stmt->get_result();

    $logs = [];
    while ($row = $result->fetch_assoc()) {
        $logs[] = $row;
    }

    header('Content-Type: application/json');
    echo json_encode($logs);
    exit;
}

// ====== GET SEMUA DATA PENGAJUAN ======
$query = "
    SELECT 
        p.*, 
        u.username AS user_username, 
        u.unit, u.email, u.nohp,
        a.username AS approved_by_username
    FROM pengajuan p
    JOIN acc u ON p.user_id = u.id
    LEFT JOIN acc a ON p.approved_by = a.id
    ORDER BY p.created_at DESC
";

$result = $conn->query($query);
$data = [];

if ($result) {
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
    header('Content-Type: application/json');
    echo json_encode($data);
} else {
    http_response_code(500);
    echo json_encode(["error" => "Database fetch error: " . $conn->error]);
}
exit;
?>
