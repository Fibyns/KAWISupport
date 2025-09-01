<?php
session_start();
header('Content-Type: application/json');
require '../../../admin/assets/php/db.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $isApproved = isset($_GET['approved']) && $_GET['approved'] == 1;
        $status = $isApproved ? 'Approved' : 'Pending';

        $query = "SELECT id, username, nipp, unit, jabatan, nohp, email, approved_at, approved_by
                  FROM acc
                  WHERE role = 'IT' AND status = ?
                  ORDER BY created_at DESC";

        $stmt = $conn->prepare($query);
        $stmt->bind_param("s", $status);
        $stmt->execute();
        $result = $stmt->get_result();

        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }

        echo json_encode($data);
        $stmt->close();
        break;

    case 'POST':
        $input = json_decode(file_get_contents("php://input"), true);
        if (!isset($input['id'])) {
            http_response_code(400);
            echo json_encode(["error" => "ID tidak ditemukan."]);
            exit;
        }
    
        $id = intval($input['id']);
        $approvedBy = isset($_SESSION['username']) ? $_SESSION['username'] : 'admin';
    
        $stmt = $conn->prepare("UPDATE acc SET status = 'Approved', approved_at = NOW(), approved_by = ? WHERE id = ? AND role = 'IT'");
        $stmt->bind_param("si", $approvedBy, $id);
    
        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "User berhasil di-approve."]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Gagal approve user."]);
        }
    
        $stmt->close();
        break;
        
    case 'DELETE':
        $input = json_decode(file_get_contents("php://input"), true);
        if (!isset($input['id'])) {
            http_response_code(400);
            echo json_encode(["error" => "ID tidak ditemukan."]);
            exit;
        }
    
        $id = intval($input['id']);
    
        $stmt = $conn->prepare("DELETE FROM acc WHERE id = ? AND status = 'Approved' AND role = 'IT'");
        $stmt->bind_param("i", $id);
    
        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "User berhasil dihapus."]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Gagal menghapus user."]);
        }
    
        $stmt->close();
        break;

    default:
        http_response_code(405);
        echo json_encode(["error" => "Method tidak diizinkan."]);
        break;
}

$conn->close();
?>
