<?php
session_start();
include("../admin/assets/php/db.php");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username']);
    $nipp = trim($_POST['nipp']);
    $new_password = $_POST['new_password'];

    // Validasi input
    if (empty($username) || empty($nipp) || empty($new_password)) {
        header("Location: ../auth.html?error=" . urlencode("Semua field wajib diisi."));
        exit;
    }

    $stmt = $conn->prepare("SELECT id FROM acc WHERE username = ? AND nipp = ?");
    $stmt->bind_param("ss", $username, $nipp);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result && $result->num_rows === 1) {
        $user = $result->fetch_assoc();
        $user_id = $user['id'];

        $hashed_password = password_hash($new_password, PASSWORD_DEFAULT);

        $update = $conn->prepare("UPDATE acc SET password = ? WHERE id = ?");
        $update->bind_param("si", $hashed_password, $user_id);
        if ($update->execute()) {
            // ✅ Redirect ke login dengan pesan sukses
            header("Location: ../auth.html?success=" . urlencode("Password berhasil diubah! Silakan login."));
            exit;
        } else {
            header("Location: ../auth.html?error=" . urlencode("Gagal menyimpan password baru."));
            exit;
        }
        $update->close();
    } else {
        header("Location: ../auth.html?error=" . urlencode("Username atau NIPP tidak ditemukan."));
        exit;
    }

    $stmt->close();
}
?>
