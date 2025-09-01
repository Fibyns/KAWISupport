<?php
session_start();
header('Content-Type: application/json');
include("../../../user/assets/php/db.php");

if (!isset($_SESSION['user_id']) || empty($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'User belum login']);
    exit;
}

$user_id = (int) $_SESSION['user_id'];
$limit = 5; // default

// Cek limit khusus user
$stmt_limit_user = $conn->prepare("
    SELECT limit_value FROM request_limits 
    WHERE user_id = ? 
    ORDER BY id DESC 
    LIMIT 1
");
$stmt_limit_user->bind_param("i", $user_id);
$stmt_limit_user->execute();
$result_limit_user = $stmt_limit_user->get_result();

if ($result_limit_user && $result_limit_user->num_rows > 0) {
    $limitData = $result_limit_user->fetch_assoc();
    $limit = (int) $limitData['limit_value'];
    $source = "pegawai";
} else {
    // Cek global limit
    $result_global_limit = $conn->query("
        SELECT limit_value FROM request_limits 
        WHERE user_id IS NULL 
        ORDER BY id DESC 
        LIMIT 1
    ");
    if ($result_global_limit && $result_global_limit->num_rows > 0) {
        $limitData = $result_global_limit->fetch_assoc();
        $limit = (int) $limitData['limit_value'];
        $source = "global";
    } else {
        $source = "default";
    }
}
$stmt_limit_user->close();

// Hitung permintaan user hari ini dengan status aktif
$stmt_count = $conn->prepare("
    SELECT COUNT(*) as total FROM pengajuan 
    WHERE user_id = ? 
    AND status IN ('pending', 'in-progress', 'approved') 
    AND DATE(created_at) = CURDATE()
");
$stmt_count->bind_param("i", $user_id);
$stmt_count->execute();
$result_count = $stmt_count->get_result();
$countData = $result_count->fetch_assoc();
$currentRequests = (int) $countData['total'];
$stmt_count->close();

$limitReached = $currentRequests >= $limit;

echo json_encode([
    'success' => true,
    'limitReached' => $limitReached,
    'currentRequests' => $currentRequests,
    'limit' => $limit,
    'source' => $source,
    'message' => $limitReached 
        ? "Anda sudah mencapai limit permintaan harian ($limit)." 
        : "Anda bisa mengirim permintaan."
]);
exit;
?>
