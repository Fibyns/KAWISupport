<?php
session_start();
header('Content-Type: application/json');
require '../../../admin/assets/php/db.php';

// Cek koneksi
if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

$action = $_GET['action'] ?? $_POST['action'] ?? null;
$response = ['success' => false, 'message' => 'Invalid action'];

try {
    switch ($action) {
        case 'read':
            $stmt = $conn->prepare("SELECT * FROM units ORDER BY id DESC");
            if ($stmt === false) {
                throw new Exception('Prepare failed: ' . $conn->error);
            }
            
            $stmt->execute();
            $result = $stmt->get_result();
            $units = [];
            
            while ($row = $result->fetch_assoc()) {
                $units[] = $row;
            }
            
            echo json_encode($units);
            exit;
            
        case 'get':
            $id = intval($_GET['id'] ?? 0);
            $stmt = $conn->prepare("SELECT * FROM units WHERE id = ?");
            $stmt->bind_param("i", $id);
            $stmt->execute();
            $result = $stmt->get_result();
            
            if ($result->num_rows > 0) {
                echo json_encode($result->fetch_assoc());
            } else {
                echo json_encode(null);
            }
            exit;
            
        case 'create':
            $nama_unit = trim($_POST['nama_unit'] ?? '');
            
            if (empty($nama_unit)) {
                $response['message'] = 'Nama unit tidak boleh kosong';
            } else {
                $stmt = $conn->prepare("INSERT INTO units (nama_unit) VALUES (?)");
                $stmt->bind_param("s", $nama_unit);
                
                if ($stmt->execute()) {
                    $response = [
                        'success' => true,
                        'message' => 'Unit berhasil ditambahkan',
                        'id' => $stmt->insert_id
                    ];
                } else {
                    $response['message'] = 'Gagal menambahkan unit';
                }
            }
            break;
            
        case 'update':
            $id = intval($_POST['id'] ?? 0);
            $nama_unit = trim($_POST['nama_unit'] ?? '');
            
            if (empty($nama_unit)) {
                $response['message'] = 'Nama unit tidak boleh kosong';
            } else {
                $stmt = $conn->prepare("UPDATE units SET nama_unit = ? WHERE id = ?");
                $stmt->bind_param("si", $nama_unit, $id);
                
                if ($stmt->execute()) {
                    $response = [
                        'success' => true,
                        'message' => 'Unit berhasil diperbarui'
                    ];
                } else {
                    $response['message'] = 'Gagal memperbarui unit';
                }
            }
            break;
            
        case 'delete':
            $id = intval($_POST['id'] ?? 0);
            $stmt = $conn->prepare("DELETE FROM units WHERE id = ?");
            $stmt->bind_param("i", $id);
            
            if ($stmt->execute()) {
                $response = [
                    'success' => true,
                    'message' => 'Unit berhasil dihapus'
                ];
            } else {
                $response['message'] = 'Gagal menghapus unit';
            }
            break;
            
        default:
            $response['message'] = 'Aksi tidak valid';
    }
} catch (Exception $e) {
    $response['message'] = 'Terjadi kesalahan: ' . $e->getMessage();
} finally {
    echo json_encode($response);
}
?>