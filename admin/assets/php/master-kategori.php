<?php
session_start();
header('Content-Type: application/json');
require '../../../admin/assets/php/db.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    switch($method) {
        case 'GET':
            $stmt = $pdo->query("SELECT * FROM service_options WHERE is_active = TRUE ORDER BY category, id");
            $options = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($options);
            break;
            
        case 'POST':
            $data = json_decode(file_get_contents('php://input'), true);
            
            // Validasi input
            if (empty($data['category']) || empty($data['label'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Kategori dan label harus diisi']);
                exit;
            }
            
            $allowed_categories = ['network', 'software', 'hardware', 'support'];
            if (!in_array($data['category'], $allowed_categories)) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Kategori tidak valid']);
                exit;
            }
            
            // Generate ID
            $stmt = $pdo->prepare("SELECT MAX(id) as max_id FROM service_options WHERE category = ?");
            $stmt->execute([$data['category']]);
            $result = $stmt->fetch();
            
            $next_num = 1;
            if ($result && $result['max_id']) {
                $next_num = intval(substr($result['max_id'], strlen($data['category']) + 1)) + 1;
            }
            $next_id = $data['category'] . '_' . $next_num;
            
            // Insert data
            $stmt = $pdo->prepare("INSERT INTO service_options (id, category, label, description, created_by) VALUES (?, ?, ?, ?, ?)");
            $success = $stmt->execute([
                $next_id,
                $data['category'],
                $data['label'],
                $data['description'] ?? null,
                $data['created_by'] ?? 'admin'
            ]);
            
            echo json_encode(['success' => $success, 'id' => $next_id]);
            break;
            
        case 'DELETE':
            $data = json_decode(file_get_contents("php://input"), true);
            $id = $data['id'] ?? $_GET['id'] ?? null;
            
            if (!$id) {
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'ID tidak valid']);
                exit;
            }
            
            // Soft delete
            $stmt = $pdo->prepare("UPDATE service_options SET is_active = FALSE WHERE id = ?");
            $success = $stmt->execute([$id]);
            
            echo json_encode(['success' => $success]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'message' => 'Method tidak diizinkan']);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
?>