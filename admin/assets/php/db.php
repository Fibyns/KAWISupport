<?php
$host = "localhost";
$user = "root";
$password = "";
$dbname = "kawis_request";

$conn = new mysqli($host, $user, $password, $dbname);

if ($conn->connect_error) {
    die("Koneksi gagal: " . $conn->connect_error);
}
?>