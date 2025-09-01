<?php
session_start();
include("../../../user/assets/php/db.php");

if (!isset($_SESSION['user_id'])) {
  echo "error";  // Jika user belum login
  exit;
}

$user_id = $_SESSION['user_id'];
$id = $_POST['id'];  // Ambil ID dari request POST

// Query untuk menghapus data berdasarkan ID
$sql = "DELETE FROM pengajuan WHERE id = ? AND user_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $id, $user_id);  // i = integer
if ($stmt->execute()) {
  echo "success";  // Mengembalikan pesan sukses
} else {
  echo "error";  // Mengembalikan pesan error
}

$conn->close();
?>
