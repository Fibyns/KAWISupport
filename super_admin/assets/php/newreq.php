<?php
session_start();
header('Content-Type: application/json');
include("../../../user/assets/php/db.php");

try {
    // Validasi session user
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'User belum login']);
        exit;
    }

    // Ambil data dari form
    $kategori_network = $_POST['kategori_network'] ?? null;
    $kategori_software = $_POST['kategori_software'] ?? null;
    $kategori_hardware = $_POST['kategori_hardware'] ?? null;
    $kategori_teknis = $_POST['kategori_teknis'] ?? null;
    $merk = $_POST['merk'] ?? '';
    $lokasi = $_POST['lokasi'] ?? '';
    $detail = $_POST['detail'] ?? '';
    $alasan = $_POST['alasan'] ?? '';

    // Buat nomor tiket
    $ticketNumber = 'TICKET-' . date('YmdHis') . '-' . strtoupper(substr(uniqid(), -6));

    // Ambil data user berdasarkan user_id dari session
    $user_id = $_SESSION['user_id'];
    $stmt = $conn->prepare("SELECT username, nipp, unit, jabatan, nohp FROM acc WHERE id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();

    // Validasi data user ditemukan
    if ($result->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'Data user tidak ditemukan']);
        exit;
    }

    $row = $result->fetch_assoc();

    // Ambil detail user
    $username = $row['username'];
    $nipp = $row['nipp'];
    $unit = $row['unit'];
    $jabatan = $row['jabatan'];
    $nohp = $row['nohp'];
    $nama = $username;  // Mengisi variabel $nama dengan $username

    // Query insert data pengajuan
    $stmt_insert = $conn->prepare("INSERT INTO pengajuan (
        user_id, ticket_number, nama, nipp, unit, jabatan, nohp,
        kategori_network, kategori_software, kategori_hardware, kategori_teknis,
        merk, lokasi, detail, alasan, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW())");

    if (!$stmt_insert) {
        echo json_encode(['success' => false, 'message' => 'Gagal mempersiapkan query: ' . $conn->error]);
        exit;
    }

    $stmt_insert->bind_param(
        "issssssssssssss",
        $user_id, $ticketNumber, $nama, $nipp, $unit, $jabatan, $nohp,
        $kategori_network, $kategori_software, $kategori_hardware, $kategori_teknis,
        $merk, $lokasi, $detail, $alasan
    );


    // Eksekusi insert dan respon
    if ($stmt_insert->execute()) {
        echo json_encode(['success' => true, 'ticketNumber' => $ticketNumber]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Gagal menyimpan data: ' . $stmt_insert->error]);
    }

    // Tutup statement
    $stmt_insert->close();
    $stmt->close();

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'System error: ' . $e->getMessage()]);
}
?>
